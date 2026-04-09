<template>
  <div>
    <!-- Auth Section -->
    <div v-if="!beverageStore.user">
      <button @click="withGoogle">Sign in with Google</button>
    </div>
    <div v-else>
      <span>👤 {{ beverageStore.user.displayName || beverageStore.user.email }}</span>
      <button @click="signOut">Sign out</button>
    </div>

    <!-- Message Area -->
    <p v-if="message" style="color: #ffe0b2;">{{ message }}</p>

    <!-- Beverage Preview -->
    <Beverage :isIced="beverageStore.currentTemp === 'Cold'" />

    <!-- Temperature -->
    <ul>
      <li>
        <template v-for="temp in beverageStore.temps" :key="temp">
          <label>
            <input
              type="radio"
              name="temperature"
              :value="temp"
              v-model="beverageStore.currentTemp"
            />
            {{ temp }}
          </label>
        </template>
      </li>
    </ul>

    <!-- Base -->
    <ul>
      <li>
        <template v-for="b in beverageStore.bases" :key="b.id">
          <label>
            <input
              type="radio"
              name="bases"
              :value="b"
              v-model="beverageStore.currentBase"
            />
            {{ b.name }}
          </label>
        </template>
      </li>
    </ul>

    <!-- Syrup -->
    <ul>
      <li>
        <template v-for="s in beverageStore.syrups" :key="s.id">
          <label>
            <input
              type="radio"
              name="syrups"
              :value="s"
              v-model="beverageStore.currentSyrup"
            />
            {{ s.name }}
          </label>
        </template>
      </li>
    </ul>

    <!-- Creamer -->
    <ul>
      <li>
        <template v-for="c in beverageStore.creamers" :key="c.id">
          <label>
            <input
              type="radio"
              name="creamers"
              :value="c"
              v-model="beverageStore.currentCreamer"
            />
            {{ c.name }}
          </label>
        </template>
      </li>
    </ul>

    <!-- Beverage Name -->
    <input
      type="text"
      placeholder="Beverage Name"
      v-model="beverageStore.currentName"
    />

    <!-- Make Beverage Button -->
    <button
      @click="handleMakeBeverage"
      :disabled="!beverageStore.user"
    >
      🍺 Make Beverage
    </button>

    <!-- Saved Beverages -->
    <div v-if="beverageStore.user && beverageStore.beverages.length > 0">
      <h3>Your Saved Beverages</h3>
      <ul>
        <li v-for="bev in beverageStore.beverages" :key="bev.id">
          <label>
            <input
              type="radio"
              name="savedBeverages"
              :value="bev"
              v-model="beverageStore.currentBeverage"
            />
            {{ bev.name }}
          </label>
        </li>
      </ul>
    </div>
    <div v-else-if="beverageStore.user">
      <p>No saved beverages yet.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Beverage from "./components/Beverage.vue";
import { useBeverageStore } from "./stores/beverageStore";
import { auth } from "./firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";

const beverageStore = useBeverageStore();
const message = ref("");

async function withGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
    message.value = "";
  } catch (error: any) {
    message.value = "Sign-in failed: " + error.message;
  }
}

async function signOut() {
  try {
    await firebaseSignOut(auth);
    message.value = "";
  } catch (error: any) {
    message.value = "Sign-out failed: " + error.message;
  }
}

async function handleMakeBeverage() {
  message.value = await beverageStore.makeBeverage();
}
</script>

<style lang="scss">
body,
html {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #6e4228;
  background: linear-gradient(to bottom, #6e4228 0%, #956f5a 100%);
}
ul {
  list-style: none;
}
</style>