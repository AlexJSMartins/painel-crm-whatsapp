// src/theme/colors.js

export const AppColors = {
  // Cores da Marca (Brand)
  brand: {
    primary: '#6366F1',   // Indigo (Foco no Dark Mode)
    secondary: '#0EA5E9', // Sky Blue (Foco no Light Mode)
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },

  // Light Mode (Modern Slate)
  light: {
    header: '#0F172A',      // Sidebar Escura (Slate 900)
    background: '#F1F5F9',  // Fundo (Slate 100)
    surface: '#FFFFFF',     // Cards
    border: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#64748B',
    myBubble: '#E0F2FE',    // Sky 100
    otherBubble: '#FFFFFF',
    inputBg: '#FFFFFF',
  },

  // Dark Mode (Deep Space Focus)
  dark: {
    header: '#0B0E11',      // Deep Black
    background: '#15191E',  // Gunmetal
    surface: '#1E2329',     // Lighter Gunmetal
    border: '#2A3038',
    textPrimary: '#E2E8F0',
    textSecondary: '#94A3B8',
    myBubble: '#312E81',    // Indigo 900
    otherBubble: '#272E36', 
    inputBg: '#111418',
  }
};

export default AppColors;