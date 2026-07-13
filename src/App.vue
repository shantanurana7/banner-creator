<script setup>
import { ref } from 'vue';
import { EcommsBannerModal } from './ecomms-banner';

const showBanner = ref(false);
</script>

<template>
  <div style="min-height: 100vh; font-family: Inter, system-ui, Arial, sans-serif;">
    <!-- Top Navigation -->
    <nav style="
      position: fixed; top: 0; left: 0; right: 0; z-index: 100;
      background: linear-gradient(135deg, #00338D 0%, #005EB8 100%);
      box-shadow: 0 2px 16px rgba(0,51,141,0.25);
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 32px; height: 56px;
    ">
      <!-- Brand -->
      <div style="display: flex; align-items: center; gap: 12px;">
        <img
          src="/assets/KPMG_white_logo.svg"
          alt="KPMG"
          style="height: 24px; display: block;"
          @error="e => { e.target.style.display = 'none'; }"
        />
        <span style="color: rgba(255,255,255,0.45); font-size: 18px; font-weight: 300;">|</span>
        <span style="color: rgba(255,255,255,0.8); font-size: 13px; font-weight: 500; letter-spacing: 0.02em;">
          Design Tools
        </span>
      </div>

      <!-- Nav items -->
      <div style="display: flex; align-items: center; gap: 8px;">
        <button
          @click="showBanner = true"
          class="nav-btn"
          style="
            display: flex; align-items: center; gap: 7px;
            padding: 7px 18px; border-radius: 8px;
            background: rgba(255,255,255,0.15);
            border: 1.5px solid rgba(255,255,255,0.3);
            color: #fff; font-size: 13px; font-weight: 600;
            cursor: pointer; font-family: inherit;
            transition: all 0.15s;
            letter-spacing: 0.01em;
          "
          @mouseenter="e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.6)';
          }"
          @mouseleave="e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)';
          }"
        >
          <!-- Image icon -->
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
          Ecomm Banner
        </button>
      </div>
    </nav>

    <!-- Page Content -->
    <main style="
      padding-top: 56px; min-height: 100vh; box-sizing: border-box;
      background: linear-gradient(180deg, #f0f4f8 0%, #e8eef6 100%);
      display: flex; align-items: center; justify-content: center;
    ">
      <div style="text-align: center; padding: 0 24px;">
        <div style="
          display: inline-flex; align-items: center; justify-content: center;
          width: 80px; height: 80px; border-radius: 20px;
          background: linear-gradient(135deg, #00338D, #005EB8);
          margin-bottom: 24px; box-shadow: 0 8px 32px rgba(0,51,141,0.2);
        ">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
        </div>
        
        <h1 style="font-size: 32px; font-weight: 700; color: #00338D; margin: 0 0 12px; letter-spacing: -0.02em;">
          Ecomm Banner Creator
        </h1>
        
        <p style="font-size: 15px; color: #64748b; margin: 0 0 32px; max-width: 440px; line-height: 1.6; display: inline-block;">
          Create professional KPMG ecomms banners with window motif, swoosh effects, and custom text overlays. Export at 600×250px.
        </p>
        
        <br />
        
        <button
          @click="showBanner = true"
          style="
            display: inline-flex; align-items: center; gap: 8px;
            padding: 12px 28px; border-radius: 10px;
            background: linear-gradient(135deg, #00338D 0%, #005EB8 100%);
            border: none; color: #fff; font-size: 15px; font-weight: 700;
            cursor: pointer; box-shadow: 0 4px 20px rgba(0,51,141,0.35);
            font-family: inherit; letter-spacing: 0.01em;
            transition: all 0.2s;
          "
          @mouseenter="e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,51,141,0.45)'; }"
          @mouseleave="e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,51,141,0.35)'; }"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
          Open Banner Creator
        </button>
      </div>
    </main>

    <!-- Ecomm Banner Modal -->
    <EcommsBannerModal :is-open="showBanner" @close="showBanner = false" />
  </div>
</template>
