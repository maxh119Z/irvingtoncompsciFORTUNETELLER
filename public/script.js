import { initializeApp} from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCV2vOssMS3YL7dNfGVCN2YoAUFNswYFPw",
  authDomain: "csclub-8af40.firebaseapp.com",
  projectId: "csclub-8af40",
  storageBucket: "csclub-8af40.appspot.com",
  messagingSenderId: "328366058988",
  appId: "1:328366058988:web:304f20839b9b7812ffe4c9",
  measurementId: "G-MJNXHFN2KK"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const fortunesCollection = collection(db, "fortunes");

// --- DOM Element References ---
const rollButton = document.getElementById('roll-button');
const fortuneDisplay = document.getElementById('fortune-display');
const fortuneList = document.getElementById('fortune-list');
const addFortuneForm = document.getElementById('add-fortune-form');
const newFortuneHtml = document.getElementById('new-fortune-html'); // Changed

const modal = document.getElementById('result-modal');
const modalFortuneContent = document.getElementById('modal-fortune-content'); // Changed
const closeModalButton = document.querySelector('.close-button');
const rollAgainButton = document.getElementById('roll-again-button');

let fortuneBank = [];
let rollingInterval = null;

// --- Template for the HTML input ---
const htmlTemplate = `<div class="fortune-content">
    <p class="text">Your fortune here...</p>
    <p class="yourname">Your name here...</p>
</div>`;

// Set the default value of the textarea
newFortuneHtml.value = htmlTemplate;

// --- Firebase Functions ---
const q = query(fortunesCollection, orderBy("createdAt", "desc"));

onSnapshot(q, (snapshot) => {
    fortuneBank = [];
    fortuneList.innerHTML = ''; 

    snapshot.docs.forEach(doc => {
        const fortune = { id: doc.id, ...doc.data() };
        fortuneBank.push(fortune);

        const li = document.createElement('li');
        // DANGEROUS: Directly rendering user-provided HTML. Only for controlled environments.
        li.innerHTML = fortune.rawHTML + `<button class="delete-btn" data-id="${fortune.id}"><i class="fas fa-trash"></i></button>`;
        fortuneList.appendChild(li);
    });
});

// Add a new fortune from the HTML
addFortuneForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rawHTML = newFortuneHtml.value.trim();

    if (rawHTML) {
        try {
            await addDoc(fortunesCollection, {
                rawHTML: rawHTML, // Save the entire HTML string
                createdAt: serverTimestamp()
            });
            console.log("Fortune HTML added!");
            // Reset textarea to the template for the next person
            newFortuneHtml.value = htmlTemplate;
        } catch (err) {
            console.error("Error adding fortune: ", err);
        }
    }
});

// Delete a fortune
fortuneList.addEventListener('click', async (e) => {
    const deleteButton = e.target.closest('.delete-btn');
    if (deleteButton) {
        const id = deleteButton.dataset.id;
        if (confirm('Are you sure you want to delete this fortune?')) {
            try {
                await deleteDoc(doc(db, "fortunes", id));
            } catch (err) {
                console.error("Error deleting fortune: ", err);
            }
        }
    }
});

// --- Fortune Rolling Logic ---
function startRolling() {
    if (fortuneBank.length < 1) { // Can roll even with one fortune
        alert("Add a fortune to the bank to begin!");
        return;
    }
    rollButton.disabled = true;
    fortuneDisplay.classList.remove('shine');

    rollingInterval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * fortuneBank.length);
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = fortuneBank[randomIndex].rawHTML;
        const fortuneText = tempDiv.querySelector('.text')?.textContent || "A mysterious fortune...";
        fortuneDisplay.textContent = fortuneText;
    }, 100);

    setTimeout(stopRolling, 3000);
}

function stopRolling() {
    if (!rollingInterval) return;
    clearInterval(rollingInterval);
    rollingInterval = null;

    const finalFortune = fortuneBank[Math.floor(Math.random() * fortuneBank.length)];
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = finalFortune.rawHTML;
    const fortuneText = tempDiv.querySelector('.text')?.textContent || "A mysterious fortune...";

    fortuneDisplay.textContent = fortuneText;
    fortuneDisplay.classList.add('shine');

    showModal(finalFortune);
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
}

// --- Modal Logic ---
function showModal(fortune) {
    // DANGEROUS: Renders the saved HTML directly in the modal.
    modalFortuneContent.innerHTML = "you will be a(n)...<br>" + fortune.rawHTML;
    modal.className = 'modal';
}

function hideModal() {
    modal.className = 'modal-hidden';
    rollButton.disabled = false;
}

// --- Event Listeners ---
rollButton.addEventListener('click', startRolling);
closeModalButton.addEventListener('click', hideModal);
rollAgainButton.addEventListener('click', () => {
    hideModal();
    startRolling();
});