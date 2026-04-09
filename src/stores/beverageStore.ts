import { defineStore } from "pinia";
import {
  BaseBeverageType,
  CreamerType,
  SyrupType,
  BeverageType,
} from "../types/beverage";
import tempretures from "../data/tempretures.json";
import db from "../firebase";
import { auth } from "../firebase";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  onSnapshot,
  query,
  where,
  Unsubscribe,
} from "firebase/firestore";
import { User } from "firebase/auth";

// Holds the active Firestore listener so we can detach it when user changes
let unsubscribeBeverages: Unsubscribe | null = null;

export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    temps: tempretures,
    currentTemp: tempretures[0],
    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,
    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,
    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
    user: null as User | null,
    message: "",
  }),

  actions: {
    // Loads ingredient data from Firestore before app renders
    async init() {
      // Load bases
      const basesSnap = await getDocs(collection(db, "bases"));
      this.bases = basesSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as BaseBeverageType[];
      this.currentBase = this.bases[0] ?? null;

      // Load syrups
      const syrupsSnap = await getDocs(collection(db, "syrups"));
      this.syrups = syrupsSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as SyrupType[];
      this.currentSyrup = this.syrups[0] ?? null;

      // Load creamers
      const creamersSnap = await getDocs(collection(db, "creamers"));
      this.creamers = creamersSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as CreamerType[];
      this.currentCreamer = this.creamers[0] ?? null;
    },

    // Called by onAuthStateChanged in main.ts whenever login/logout happens
    setUser(user: User | null) {
      this.user = user;

      // Detach previous Firestore listener if it exists
      if (unsubscribeBeverages) {
        unsubscribeBeverages();
        unsubscribeBeverages = null;
      }

      // If logged out, clear beverages and stop
      if (!user) {
        this.beverages = [];
        this.currentBeverage = null;
        return;
      }

      // Start a new real-time listener for only this user's beverages
      const q = query(
        collection(db, "beverages"),
        where("uid", "==", user.uid)
      );

      unsubscribeBeverages = onSnapshot(q, (snapshot) => {
        this.beverages = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as BeverageType[];

        // Keep currentBeverage valid after list updates
        const stillExists = this.beverages.find(
          (b) => b.id === this.currentBeverage?.id
        );
        if (this.beverages.length === 0) {
          this.currentBeverage = null;
        } else if (!stillExists) {
          this.currentBeverage = this.beverages[0];
        }
      });
    },

    // Creates and saves a new beverage to Firestore
    async makeBeverage(): Promise<string> {
      if (!this.user) {
        return "No user logged in, please sign in first.";
      }

      if (
        !this.currentBase ||
        !this.currentSyrup ||
        !this.currentCreamer ||
        !this.currentName.trim()
      ) {
        return "Please complete all beverage options and the name before making a beverage.";
      }

      const id = `${this.user.uid}_${Date.now()}`;

      const beverage: BeverageType = {
        id,
        uid: this.user.uid,
        name: this.currentName.trim(),
        temp: this.currentTemp,
        base: this.currentBase,
        syrup: this.currentSyrup,
        creamer: this.currentCreamer,
      };

      await setDoc(doc(db, "beverages", id), beverage);

      // Clear the name field after saving
      this.currentName = "";

      return `Beverage ${beverage.name} made successfully!`;
    },
  },
});