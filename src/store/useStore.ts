import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Withdrawal {
  id: string;
  userEmail: string;
  amount: number;
  address: string;
  network: 'bitcoin' | 'ethereum' | 'usdt';
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
  transactionHash?: string;
  screenshotUrl?: string;
  screenshotUploadedAt?: string;
}

export interface User {
  email: string;
  registeredAt: string;
  lastLogin: string;
  balance: number;
}

export interface AdminSettings {
  supportPhone: string;
  supportEmail: string;
  bitcoinAddress: string;
  ethereumAddress: string;
  usdtAddress: string;
  withdrawalFee: number;
  maxWithdrawal: number;
}

interface StoreState {
  // Auth
  currentUser: User | null;
  users: User[];
  isLoggedIn: boolean;
  login: (email: string, password: string) => boolean;
  signup: (email: string, password: string) => boolean;
  logout: () => void;

  // Withdrawals
  withdrawals: Withdrawal[];
  submitWithdrawal: (withdrawal: Omit<Withdrawal, 'id' | 'timestamp'>) => void;
  approveWithdrawal: (id: string, transactionHash: string) => void;
  rejectWithdrawal: (id: string) => void;
  uploadScreenshot: (withdrawalId: string, screenshotUrl: string) => void;
  getPendingWithdrawals: () => Withdrawal[];
  getUserWithdrawals: (email: string) => Withdrawal[];

  // Admin
  adminSettings: AdminSettings;
  updateAdminSettings: (settings: Partial<AdminSettings>) => void;
  isAdminLoggedIn: boolean;
  adminLogin: (code: string) => boolean;
  adminLogout: () => void;

  // Dark Mode
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const useStore = create<StoreState>(
  persist(
    (set, get) => ({
      // Auth
      currentUser: null,
      users: [
        {
          email: 'demo@example.com',
          registeredAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          balance: 65000,
        },
      ],
      isLoggedIn: false,
      isAdminLoggedIn: false,

      login: (email: string, password: string) => {
        if (password.length >= 8) {
          const user = get().users.find((u) => u.email === email);
          if (user) {
            set({
              currentUser: { ...user, lastLogin: new Date().toISOString() },
              isLoggedIn: true,
            });
            return true;
          }
        }
        return false;
      },

      signup: (email: string, password: string) => {
        if (password.length >= 8) {
          const newUser: User = {
            email,
            registeredAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            balance: 65000,
          };
          set((state) => ({
            users: [...state.users, newUser],
            currentUser: newUser,
            isLoggedIn: true,
          }));
          return true;
        }
        return false;
      },

      logout: () => set({ currentUser: null, isLoggedIn: false }),

      // Withdrawals
      withdrawals: [],
      submitWithdrawal: (withdrawal) => {
        const newWithdrawal: Withdrawal = {
          ...withdrawal,
          id: `WD-${Date.now()}`,
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          withdrawals: [...state.withdrawals, newWithdrawal],
        }));
      },

      approveWithdrawal: (id: string, transactionHash: string) => {
        set((state) => ({
          withdrawals: state.withdrawals.map((w) =>
            w.id === id
              ? { ...w, status: 'approved', transactionHash }
              : w
          ),
        }));
      },

      rejectWithdrawal: (id: string) => {
        set((state) => ({
          withdrawals: state.withdrawals.map((w) =>
            w.id === id ? { ...w, status: 'rejected' } : w
          ),
        }));
      },

      uploadScreenshot: (withdrawalId: string, screenshotUrl: string) => {
        set((state) => ({
          withdrawals: state.withdrawals.map((w) =>
            w.id === withdrawalId
              ? {
                  ...w,
                  screenshotUrl,
                  screenshotUploadedAt: new Date().toISOString(),
                }
              : w
          ),
        }));
      },

      getPendingWithdrawals: () => {
        return get().withdrawals.filter((w) => w.status === 'pending');
      },

      getUserWithdrawals: (email: string) => {
        return get().withdrawals.filter((w) => w.userEmail === email);
      },

      // Admin
      adminSettings: {
        supportPhone: '+1 (256) 563-1275',
        supportEmail: 'support@federalgrant.com',
        bitcoinAddress: 'bc1q036k7urq5pvjq29pep96ds4gftgmwycymnzs48',
        ethereumAddress: '0xb8DDf6611c7A8a5D726B68F2A5F110BD2B839dAd',
        usdtAddress: 'TWuspo2EFsdb551sVaXJjM7yZ3fGiP2UZ5',
        withdrawalFee: 2.5,
        maxWithdrawal: 50000,
      },

      updateAdminSettings: (settings) => {
        set((state) => ({
          adminSettings: { ...state.adminSettings, ...settings },
        }));
      },

      adminLogin: (code: string) => {
        if (code === 'Q5HJ-8ZK4-6RWB') {
          set({ isAdminLoggedIn: true });
          return true;
        }
        return false;
      },

      adminLogout: () => set({ isAdminLoggedIn: false }),

      // Dark Mode
      isDarkMode: false,
      toggleDarkMode: () => {
        set((state) => {
          const newDarkMode = !state.isDarkMode;
          if (newDarkMode) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          return { isDarkMode: newDarkMode };
        });
      },
    }),
    {
      name: 'grant-portal-store',
    }
  )
);
