import { db } from "@/config/firebaseConfig";
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { deleteObject, getStorage, ref } from "firebase/storage";

export type PaymentType = "monthly" | "classes";
export type PaymentMethod = "cash" | "transfer";

export interface UserData {
  id: string;
  name: string;
  phone: string;
  emergencyNumber: string;
  photoUri?: string | null;

  // Legacy / nota reutilizada (última observación de pago)
  classesComment?: string;

  // Nuevo
  paymentType?: PaymentType | null;
  paymentMethod?: PaymentMethod | null;

  subscriptionStart?: Timestamp | null;
  subscriptionEnd?: Timestamp | null;

  classesTotal?: number | null;
  classesRemaining?: number | null;
}

export const getUserById = async (id: string): Promise<UserData | null> => {
  const ref = doc(db, "users", id);
  const snap = await getDoc(ref);

  if (!snap.exists()) return null;

  const data = snap.data() as Omit<UserData, "id">;
  return { id, ...data };
};

// Crear nuevo usuario
export const saveUser = async (user: UserData) => {
  const ref = doc(db, "users", user.id);

  await setDoc(ref, {
    ...user,
    createdAt: serverTimestamp(),

    // Defaults
    paymentType: user.paymentType ?? null,
    paymentMethod: user.paymentMethod ?? null,
    subscriptionStart: user.subscriptionStart ?? null,
    subscriptionEnd: user.subscriptionEnd ?? null,
    classesTotal: user.classesTotal ?? null,
    classesRemaining: user.classesRemaining ?? null,
    classesComment: user.classesComment ?? "",
  });
};


// ✅ Nuevo: pago por mes
// ✅ Pago mensual con extensión inteligente:
// - Si el plan está vigente (subscriptionEnd > now): extiende desde el vencimiento actual
// - Si está vencido o no existe: empieza desde hoy
export const updateUserMonthlyPayment = async (
  id: string,
  months: number = 1,
  method: PaymentMethod = "cash",
  note?: string,
) => {
  const ref = doc(db, "users", id);

  // Leemos el user para decidir desde cuándo correr
  const snap = await getDoc(ref);
  const data = snap.exists() ? (snap.data() as any) : null;

  const now = new Date();

  // Si ya tenía mensual vigente, usamos el subscriptionEnd como base
  let baseStart = now;

  const currentEndTs = data?.subscriptionEnd;
  const currentEndDate: Date | null =
    currentEndTs?.toDate?.() instanceof Date ? currentEndTs.toDate() : null;

  if (currentEndDate && currentEndDate.getTime() > now.getTime()) {
    // sigue vigente: extender desde el vencimiento actual
    baseStart = currentEndDate;
  }

  const newEnd = new Date(baseStart);
  newEnd.setMonth(newEnd.getMonth() + Math.max(1, months));

  await updateDoc(ref, {
    paymentType: "monthly",
    paymentMethod: method,

    subscriptionStart: Timestamp.fromDate(baseStart),
    subscriptionEnd: Timestamp.fromDate(newEnd),

    // reutilizamos classesComment como observación del pago (para mensual también)
    ...(note !== undefined ? { classesComment: note } : {}),

    lastPaymentDate: serverTimestamp(),

    // limpiar clases
    classesTotal: null,
    classesRemaining: null,
  });
};


// ✅ Nuevo: pago por clases
export const updateUserClassesPayment = async (
  id: string,
  classesTotal: number,
  method: PaymentMethod = "cash",
  note?: string,
) => {
  const ref = doc(db, "users", id);

  await updateDoc(ref, {
    paymentType: "classes",
    paymentMethod: method,

    classesTotal,
    classesRemaining: classesTotal,

    // reutilizamos como observación del pago
    classesComment: note ?? "",

    lastPaymentDate: serverTimestamp(),

    // limpiar mensual
    subscriptionStart: null,
    subscriptionEnd: null,
  });
};

export const deleteUserById = async (id: string): Promise<void> => {
  if (!id) throw new Error("ID inválido");

  const userRef = doc(db, "users", id);

  // 1️⃣ Obtener datos para saber si tiene foto
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    throw new Error("El usuario no existe");
  }

  const data = snap.data();

  // 2️⃣ Eliminar foto si existe
  if (data?.photoUri) {
    try {
      const storage = getStorage();
      const photoRef = ref(storage, `users/${id}.jpg`);
      await deleteObject(photoRef);
    } catch (error) {
      // No frenamos el borrado si falla la foto
      console.warn("No se pudo eliminar la foto:", error);
    }
  }

  // 3️⃣ Eliminar documento
  await deleteDoc(userRef);
};