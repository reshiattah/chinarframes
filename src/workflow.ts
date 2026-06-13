import { db } from "./firebase";
import { collection, addDoc, getDoc, doc, query, where, getDocs, updateDoc } from "firebase/firestore";

// Track loaded shared documents state
export let savedDocIds: Record<string, string> = {};
export let currentBookingId: string | null = null;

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
    (e as HTMLElement).style.background = 'rgba(255,255,255,0.02)';
    (e as HTMLElement).style.color = 'var(--white)';
  });
  const colors: Record<string, string[]> = { 
    approve: ['rgba(45,138,62,0.15)','#2D8A3E','#ffffff'], 
    revise: ['rgba(255,200,0,0.15)','#FFC800','#ffffff'], 
    reshoot: ['rgba(192,57,43,0.15)','#C0392B','#ffffff'] 
  };
  el.style.background = colors[type][0];
  el.style.borderColor = colors[type][1];
  el.style.color = colors[type][2];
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

// Custom Premium Toast Alert Injector
export function showToast(msg: string) {
  const existing = document.querySelector('.custom-toast');
  if (existing) existing.remove();
  
  const t = document.createElement('div');
  t.className = 'custom-toast';
  t.innerHTML = `<span>${msg}</span>`;
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateY(15px)';
    t.style.transition = 'all 0.35s ease';
    setTimeout(() => t.remove(), 400);
  }, 3500);
}

// Live Dynamic Invoice Math Calculator
export function calculateInvoice() {
  const table = document.querySelector('#page-invoice table') as HTMLTableElement;
  if (!table) return;
  
  let subtotal = 0;
  const rows = table.querySelectorAll('tbody tr');
  rows.forEach((row) => {
    const tableRow = row as HTMLTableRowElement;
    const qtyInput = tableRow.cells[1]?.querySelector('input') as HTMLInputElement;
    const priceInput = tableRow.cells[2]?.querySelector('input') as HTMLInputElement;
    const amountCell = tableRow.cells[3] as HTMLTableCellElement;
    
    if (qtyInput && priceInput && amountCell) {
      const qty = parseFloat(qtyInput.value) || 0;
      const price = parseFloat(priceInput.value) || parseFloat(priceInput.placeholder) || 0;
      const amount = qty * price;
      
      amountCell.textContent = amount > 0 ? `₹${amount.toLocaleString('en-IN')}` : '—';
      subtotal += amount;
    }
  });

  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  // Update displays in real-time
  document.querySelectorAll('#page-invoice span').forEach((el) => {
    if (el.textContent === 'Subtotal') {
      el.nextElementSibling!.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    } else if (el.textContent === 'GST (18%)') {
      el.nextElementSibling!.textContent = `₹${gst.toLocaleString('en-IN')}`;
    }
  });

  const totalEl = document.querySelector('#page-invoice .invoice-total-amount');
  if (totalEl) {
    totalEl.textContent = `₹${total.toLocaleString('en-IN')}`;
  }
}

// Baseline prefill helper
export function prefillDefaultFields(booking: any) {
  document.querySelectorAll('input, select, textarea').forEach((el: any) => {
    const label = el.previousElementSibling?.textContent?.toLowerCase() || '';
    const placeholder = el.placeholder?.toLowerCase() || '';
    
    if (placeholder.includes('business name') || placeholder.includes('client / business name') || label.includes('client name') || label.includes('business name')) {
      el.value = booking.brand || booking.name || '';
    } else if (label.includes('contact person') || label.includes('full name') || placeholder.includes('full name')) {
      el.value = booking.name || '';
    } else if (label.includes('email address') || placeholder.includes('hello@business.com') || placeholder.includes('email')) {
      el.value = booking.email || '';
    } else if (label.includes('instagram') || placeholder.includes('@yourbrand') || placeholder.includes('instagram handle')) {
      el.value = booking.brand || '';
    } else if (placeholder.includes('tell us what you sell') || label.includes('creative brief') || placeholder.includes('goals, references') || placeholder.includes('narrative arc') || label.includes('proposal note')) {
      el.value = booking.message || '';
    } else if (label.includes('billed to')) {
      el.value = booking.name || '';
    }
  });

  // Prefill invoice details
  const serviceInput = document.querySelector('#page-invoice table input[placeholder*="Cinematic"]') as HTMLInputElement;
  if (serviceInput) {
    serviceInput.value = `Cinematic Content (${booking.service} Package)`;
  }
  
  const priceInput = document.querySelector('#page-invoice table input[placeholder="3000"]') as HTMLInputElement;
  if (priceInput) {
    let basePrice = 3000;
    let qty = 8;
    if (booking.service === 'Starter') {
      basePrice = 3000; // 4 cinematic posts * 3000 = 12000
      qty = 4;
    } else if (booking.service === 'Growth') {
      basePrice = 3000; // 8 cinematic posts * 3000 = 24000
      qty = 8;
    } else if (booking.service === 'Premium') {
      basePrice = 3333; // 12 cinematic posts * 3333 ≈ 40000
      qty = 12;
    }
    priceInput.value = String(basePrice);

    const row = priceInput.closest('tr');
    if (row) {
      const qtyInput = row.querySelector('input[type="number"]:not([placeholder])') as HTMLInputElement;
      if (qtyInput) {
        qtyInput.value = String(qty);
      }
    }
  }

  // Set Recommended Package Select
  document.querySelectorAll('select').forEach((sel: any) => {
    for (let option of sel.options) {
      if (option.text.includes(booking.service)) {
        sel.value = option.value;
        break;
      }
    }
  });

  calculateInvoice();
}

// Map saved Firestore records to workspace page elements
export function populatePageFields(pageType: string, data: any) {
  const page = document.getElementById('page-' + pageType);
  if (!page) return;

  page.querySelectorAll('input, select, textarea').forEach((el: any) => {
    const key = el.name || el.placeholder || el.previousElementSibling?.textContent || 'field';
    if (data[key] !== undefined) {
      el.value = data[key];
    }
  });

  // Checkboxes
  if (data._checkboxes) {
    page.querySelectorAll('.check-item').forEach((item: any, idx) => {
      const box = item.querySelector('.check-box');
      const label = item.querySelector('.check-label')?.textContent || `item_${idx}`;
      if (data._checkboxes[label] !== undefined) {
        if (data._checkboxes[label]) box.classList.add('checked');
        else box.classList.remove('checked');
      }
    });
  }

  // Approval status for feedback page
  if (pageType === 'feedback' && data.approvalStatus) {
    const apprBtn = document.getElementById('appr-' + data.approvalStatus);
    if (apprBtn) {
      setApproval(apprBtn, data.approvalStatus);
    }
  }

  if (pageType === 'invoice') {
    calculateInvoice();
  }
}

// Assign globally so inline HTML onclicks work
(window as any).showPage = showPage;
(window as any).toggleCheck = toggleCheck;
(window as any).setApproval = setApproval;
(window as any).calculateInvoice = calculateInvoice;

export async function saveDocument(collectionName: string, data: any) {
  try {
    const docRef = await addDoc(collection(db, collectionName), data);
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

// Main Workspace initialization
document.addEventListener("DOMContentLoaded", async () => {
  setDates();
  
  // Attach invoice calculate listeners to quantity and price inputs
  const invoiceTable = document.querySelector('#page-invoice table');
  if (invoiceTable) {
    invoiceTable.addEventListener('input', calculateInvoice);
  }

  const params = new URLSearchParams(window.location.search);
  const bookingId = params.get("booking");
  const docId = params.get("doc");
  const type = params.get("type"); 

  if (bookingId) {
    currentBookingId = bookingId;
    console.log("Workspace running in Booking mode:", bookingId);
    
    // 1. Fetch booking info to prefill baseline fields
    try {
      const bSnap = await getDoc(doc(db, 'service_bookings', bookingId));
      if (bSnap.exists()) {
        const bookingData = bSnap.data();
        console.log("Prefilling workspace with booking data:", bookingData);
        prefillDefaultFields(bookingData);
      }
    } catch (err) {
      console.error("Failed to fetch booking metadata:", err);
    }

    // 2. Fetch all shared workflow documents under this booking in parallel
    const collectionsList = ['proposal', 'contract', 'invoice', 'onboarding', 'strategy', 'feedback', 'analytics'];
    for (const col of collectionsList) {
      try {
        const q = query(collection(db, col), where("bookingId", "==", bookingId));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const docData = snap.docs[0].data();
          const savedId = snap.docs[0].id;
          savedDocIds[col] = savedId;
          console.log(`Loaded saved shared document for ${col}:`, savedId);
          populatePageFields(col, docData);
        }
      } catch (err) {
        console.error(`Error querying saved doc for ${col}:`, err);
      }
    }
  } else if (docId && type) {
    // Legacy viewer mode fallback
    const data = await loadDocument(type, docId);
    if (data) {
      populatePageFields(type, data);
    }
  }
});

// Collaborative Save/Update Hook
export async function saveToDatabase(btn: HTMLElement) {
  const activePage = document.querySelector('.doc-page.active');
  if (!activePage) return;
  
  const type = activePage.id.replace('page-', '');
  if (type === 'overview') return;

  const data: any = { 
    updatedAt: new Date().toISOString(),
    bookingId: currentBookingId || "" 
  };
  
  // Serialize fields
  activePage.querySelectorAll('input, select, textarea').forEach((el: any) => {
    const key = el.name || el.placeholder || el.previousElementSibling?.textContent || 'field';
    data[key] = el.value || el.innerText;
  });

  // Checkboxes
  const checkboxes: Record<string, boolean> = {};
  activePage.querySelectorAll('.check-item').forEach((item: any, idx) => {
    const box = item.querySelector('.check-box');
    const label = item.querySelector('.check-label')?.textContent || `item_${idx}`;
    checkboxes[label] = box.classList.contains('checked');
  });
  if (Object.keys(checkboxes).length > 0) {
    data._checkboxes = checkboxes;
  }

  // Approval status (feedback page)
  if (type === 'feedback') {
    const activeAppr = activePage.querySelector('[id^="appr-"][style*="background"]');
    if (activeAppr) {
      data.approvalStatus = activeAppr.id.replace('appr-', '');
    }
  }

  const button = btn as HTMLButtonElement;
  const originalText = button.innerText;
  button.innerText = "Syncing Document...";
  button.disabled = true;

  try {
    let docId = savedDocIds[type];
    if (docId) {
      // Update existing document
      await updateDoc(doc(db, type, docId), data);
      showToast(`Document [${type.toUpperCase()}] updated in real-time!`);
    } else {
      // Create new document
      const newId = await saveDocument(type, data);
      if (newId) {
        savedDocIds[type] = newId;
        showToast(`Document [${type.toUpperCase()}] saved and linked to cloud!`);
      }
    }
  } catch (err) {
    console.error("Error saving document to cloud:", err);
    alert("Failed to sync document. Check console.");
  } finally {
    button.innerText = originalText;
    button.disabled = false;
  }
}

(window as any).saveToDatabase = saveToDatabase;
