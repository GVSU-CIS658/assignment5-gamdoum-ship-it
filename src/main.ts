import { createApp } from "vue";
import "./styles/mug.scss";
import { createPinia } from "pinia";
import piniaPluginPersistedState from "pinia-plugin-persistedstate";
import App from "./App.vue";
import { useBeverageStore } from "./stores/beverageStore";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import { collection, setDoc, doc } from "firebase/firestore";
import db from "./firebase";

const pinia = createPinia();
pinia.use(piniaPluginPersistedState);

const app = createApp(App);
app.use(pinia);

const store = useBeverageStore();

// Seed Firestore with ingredient data
async function seedData() {
  const bases = [
    { id: "b1", name: "Black Tea", color: "#8B4513" },
    { id: "b2", name: "Green Tea", color: "#C8E6C9" },
    { id: "b3", name: "Coffee", color: "#6F4E37" },
  ];
  const creamers = [
    { id: "c1", name: "No Cream", color: "transparent" },
    { id: "c2", name: "Milk", color: "AliceBlue" },
    { id: "c3", name: "Cream", color: "#F5F5DC" },
    { id: "c4", name: "Half & Half", color: "#FFFACD" },
  ];
  const syrups = [
    { id: "s1", name: "No Syrup", color: "transparent" },
    { id: "s2", name: "Vanilla", color: "#FFEFD5" },
    { id: "s3", name: "Caramel", color: "#DAA520" },
    { id: "s4", name: "Hazelnut", color: "#6B4423" },
  ];

  for (const b of bases) {
    await setDoc(doc(collection(db, "bases"), b.id), { name: b.name, color: b.color });
  }
  for (const c of creamers) {
    await setDoc(doc(collection(db, "creamers"), c.id), { name: c.name, color: c.color });
  }
  for (const s of syrups) {
    await setDoc(doc(collection(db, "syrups"), s.id), { name: s.name, color: s.color });
  }
  console.log("Firestore seeded!");
}

seedData();

app.mount("#app");

store.init().then(() => {
  console.log("Store initialized");
});

onAuthStateChanged(auth, (user) => {
  store.setUser(user);
});