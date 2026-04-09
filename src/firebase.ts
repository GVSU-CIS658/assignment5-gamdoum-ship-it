import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCsZJWyeEKyQ5_6PfK8iel8t-GMgIyJKi8",
  authDomain: "assignment-5-abb0f.firebaseapp.com",
  projectId: "assignment-5-abb0f",
  storageBucket: "assignment-5-abb0f.firebasestorage.app",
  messagingSenderId: "578366588357",
  appId: "1:578366588357:web:bd560b00ba75f1be7eb7ac",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export default db;
export { auth };