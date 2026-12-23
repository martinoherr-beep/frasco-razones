import {
  collection,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  writeBatch
} from "firebase/firestore";
import { db } from "./firebase";

const notesRef = collection(db, "notes");

// Escuchar todas las notas en tiempo real
export function subscribeNotes(callback) {
  const q = query(notesRef, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data()
    }));
    callback(data);
  });
}

// Marcar o desmarcar favorita
export async function toggleFavorite(noteId, currentValue) {
  const docRef = doc(db, "notes", noteId);
  await updateDoc(docRef, { isFavorite: !currentValue });
}

// Agregar una nota nueva (útil para un panel oculto de admin)
export async function addNote(text, category) {
  await addDoc(notesRef, {
    text,
    category,
    isFavorite: false,
    seen: false,
    createdAt: serverTimestamp()
  });
}

// Cargar tus 30 notas iniciales de un solo golpe (solo se ejecuta una vez)
export async function seedInitialNotes(initialNotes) {
  const batch = writeBatch(db);
  initialNotes.forEach((note) => {
    const newDoc = doc(notesRef);
    batch.set(newDoc, {
      text: note.text,
      category: note.category,
      isFavorite: false,
      seen: false,
      createdAt: serverTimestamp()
    });
  });
  await batch.commit();
}