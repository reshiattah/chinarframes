import { db } from "./firebase";
import { collection, addDoc, getDoc, doc, updateDoc } from "firebase/firestore";

export function showPage(id: string) {
  document.querySelectorAll('.doc-page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  const pageElement = document.getElementById('page-' + id);
  if (pageElement) {
    pageElement.classList.add('active');
  }
  
  const tabs = document.querySelectorAll('.nav-tab');
  const map = ['overview','proposal','contract','invoice','onboarding','strategy','feedback','analytics'];
  const idx = map.indexOf(id);
  if(idx >= 0 && tabs[idx]) tabs[idx].classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function toggleCheck(el: HTMLElement) {
  el.classList.toggle('checked');
}

export function setApproval(el: HTMLElement, type: 'approve' | 'revise' | 'reshoot') {
  document.querySelectorAll('[id^="appr-"]').forEach(e => {
    (e as HTMLElement).style.borderColor = 'var(--mist)';
    (e as HTMLElement).style.background = 'white';
  });
  const colors: Record<string, string[]> = { 
    approve: ['#E6F4EA','#2D8A3E'], 
    revise: ['#FDF6E7','#8B6310'], 
    reshoot: ['#FEF0F0','#C0392B'] 
  };
  el.style.background = colors[type][0];
  el.style.borderColor = colors[type][1];
}

export function setDates() {
  const now = new Date();
  const d = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const due = new Date(now); due.setDate(due.getDate() + 7);
  const dueStr = due.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const ref = Math.floor(Math.random() * 900 + 100);

  const ids = {
    'prop-date': d, 'prop-ref': ref,
    'cont-date': d, 'cont-ref': ref,
    'inv-date': d, 'inv-ref': ref, 'inv-due': dueStr, 'total-due': dueStr,
    'onb-date': d, 'onb-ref': ref,
    'rev-date': d, 'rev-ref': ref
  };

  for (const [id, val] of Object.entries(ids)) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  }
}

// Assign globally so inline onClick works in the HTML
(window as any).showPage = showPage;
(window as any).toggleCheck = toggleCheck;
(window as any).setApproval = setApproval;

// Firebase integration examples
export async function saveDocument(collectionName: string, data: any) {
  try {
    const docRef = await addDoc(collection(db, collectionName), data);
    console.log("Document written with ID: ", docRef.id);
    return docRef.id;
  } catch (e) {
    console.error("Error adding document: ", e);
  }
}

export async function loadDocument(collectionName: string, docId: string) {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      console.log("No such document!");
      return null;
    }
  } catch (e) {
    console.error("Error loading document: ", e);
  }
}

// Parse URL params for viewer mode
document.addEventListener("DOMContentLoaded", async () => {
  setDates();
  
  const params = new URLSearchParams(window.location.search);
  const docId = params.get("doc");
  const type = params.get("type"); // e.g., 'invoice', 'proposal'

  if (docId && type) {
    // Viewer mode - Load document from Firebase and populate
    const data = await loadDocument(type, docId);
    if (data) {
      console.log("Loaded document data:", data);
      // Here you would bind data to HTML fields based on document type
      // And perhaps set form fields to disabled/readonly for the client
    }
  }
});

export async function saveToDatabase(btn: HTMLElement) {
  // Find which page is active to know what collection we're saving to
  const activePage = document.querySelector('.doc-page.active');
  if (!activePage) return;
  
  const type = activePage.id.replace('page-', '');
  
  // Basic serialization of form fields for demo purposes
  const data: any = { createdAt: new Date() };
  activePage.querySelectorAll('input, select, textarea').forEach((el: any) => {
    if (el.placeholder || el.name || el.previousElementSibling?.textContent) {
      const key = el.name || el.placeholder || el.previousElementSibling?.textContent || 'field';
      data[key] = el.value || el.innerText;
    }
  });

  const originalText = btn.innerText;
  btn.innerText = "Saving...";
  try {
    const id = await saveDocument(type, data);
    if (id) {
      alert(`Saved ${type} to database! Share link: \n${window.location.origin}/workflow.html?type=${type}&doc=${id}`);
    }
  } catch (err) {
    alert("Failed to save. Check console for details.");
  } finally {
    btn.innerText = originalText;
  }
}

(window as any).saveToDatabase = saveToDatabase;
