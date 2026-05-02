import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Settings, Users, CreditCard, BarChart3, Copy, Download, Eye, ExternalLink } from 'lucide-react';
import { useStore, Withdrawal } from '../store/useStore';

type TabType = 'overview' | 'users' | 'withdrawals' | 'settings';

export const Admin: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [expandedWithdrawal, setExpandedWithdrawal] = useState<string | null>(null);

  const isAdminLoggedIn = useStore((state) => state.isAdminLoggedIn);
  const adminLogout = useStore((state) => state.adminLogout);
  const users = useStore((state) => state.users);
  const withdrawals = useStore((state) => state.withdrawals);
  const adminSettings = useStore((state) => state.adminSettings);
  const updateAdminSettings = useStore((state) => state.updateAdminSettings);
  const approveWithdrawal = useStore((state) => state.approveWithdrawal);
  const rejectWithdrawal = useStore((state) => state.rejectWithdrawal);

  if (!isAdminLoggedIn) {
    navigate('/admin-login');
    return null;
  }

  const handleLogout = () => {
    adminLogout();
    navigate('/admin-login');
  };

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const handleApprove = (id: string) => {
    const txHash = `0x${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;
    approveWithdrawal(id, txHash);
    alert(`Withdrawal approved with hash: ${txHash}`);
  };

  const handleReject = (id: string) => {
    rejectWithdrawal(id);
    alert('Withdrawal rejected');
  };

  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');
  const approvedWithdrawals = withdrawals.filter((w) => w.status === 'approved');
  const rejectedWithdrawals = withdrawals.filter((w) => w.status === 'rejected');

  const totalWithdrawn = withdrawals
    .filter((w) => w.status === 'approved')
    .reduce((sum, w) => sum + w.amount, 0);

  const handleCopyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    alert('Address copied to clipboard!');
  };

  const [settings, setSettings] = useState(adminSettings);

  const handleUpdateSettings = () => {
    updateAdminSettings(settings);
    alert('Settings updated successfully!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 shadow-lg border-b border-gray-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'withdrawals', label: 'Withdrawals', icon: CreditCard },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-600'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { label: 'Total Users', value: users.length, color: 'blue' },
              { label: 'Total Withdrawn', value: `$${totalWithdrawn.toLocaleString()}`, color: 'green' },
              { label: 'Pending Approvals', value: pendingWithdrawals.length, color: 'yellow' },
              { label: 'Pending Amount', value: `$${pendingWithdrawals.reduce((s, w) => s + w.amount, 0).toLocaleString()}`, color: 'red' },
            ].map((stat, i) => (
              <div
                key={i}
                className={`bg-white dark:bg-slate-800 rounded-lg p-6 shadow-lg border-l-4 border-${stat.color}-500`}
              >
                <p className="text-gray-600 dark:text-gray-400 font-semi-bold text-sm">{stat.label}</p>
                <p className={`text-2xl font-bold text-${stat.color}-600 dark:text-${stat.color}-400 mt-2`}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-slate-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Registered Users</h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">Total: {users.length} users</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-slate-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-900 dark:text-white">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-900 dark:text-white">Registered</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-900 dark:text-white">Last Login</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-900 dark:text-white">Balance</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-900 dark:text-white">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                  {users.map((user) => (
                    <tr key={user.email} className="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                      <td className="px-6 py-4 font-semi-bold text-gray-900 dark:text-white">{user.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {new Date(user.registeredAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {new Date(user.lastLogin).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 font-bold text-green-600 dark:text-green-400">
                        ${user.balance.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleCopyEmail(user.email)}
                          className="flex items-center gap-1 px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded font-bold transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                          {copiedEmail === user.email ? 'Copied!' : 'Copy'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Withdrawals Tab */}
        {activeTab === 'withdrawals' && (
          <div className="space-y-6">
            {/* Pending Withdrawals */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-slate-700 bg-yellow-50 dark:bg-yellow-900/20">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pending Withdrawals</h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{pendingWithdrawals.length} pending</p>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-slate-700">
                {pendingWithdrawals.map((withdrawal) => (
                  <WithdrawalCard
                    key={withdrawal.id}
                    withdrawal={withdrawal}
                    isExpanded={expandedWithdrawal === withdrawal.id}
                    onToggle={() =>
                      setExpandedWithdrawal(
                        expandedWithdrawal === withdrawal.id ? null : withdrawal.id
                      )
                    }
                    onApprove={handleApprove}
                    onReject={handleReject}
                  />
                ))}
              </div>
            </div>

            {/* Approved Withdrawals */}
            {approvedWithdrawals.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-slate-700 bg-green-50 dark:bg-green-900/20">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Approved Withdrawals</h2>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{approvedWithdrawals.length} approved</p>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-slate-700">
                  {approvedWithdrawals.map((withdrawal) => (
                    <WithdrawalCard
                      key={withdrawal.id}
                      withdrawal={withdrawal}
                      isExpanded={expandedWithdrawal === withdrawal.id}
                      onToggle={() =>
                        setExpandedWithdrawal(
                          expandedWithdrawal === withdrawal.id ? null : withdrawal.id
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Rejected Withdrawals */}
            {rejectedWithdrawals.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-slate-700 bg-red-50 dark:bg-red-900/20">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Rejected Withdrawals</h2>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{rejectedWithdrawals.length} rejected</p>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-slate-700">
                  {rejectedWithdrawals.map((withdrawal) => (
                    <WithdrawalCard
                      key={withdrawal.id}
                      withdrawal={withdrawal}
                      isExpanded={expandedWithdrawal === withdrawal.id}
                      onToggle={() =>
                        setExpandedWithdrawal(
                          expandedWithdrawal === withdrawal.id ? null : withdrawal.id
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Portal Settings</h2>

            <div className="space-y-6">
              {/* Support Information */}
              <div className="border-b border-gray-200 dark:border-slate-700 pb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Support Information</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                      Support Phone
                    </label>
                    <input
                      type="text"
                      value={settings.supportPhone}
                      onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border-2 border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                      Support Email
                    </label>
                    <input
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border-2 border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900"
                    />
                  </div>
                </div>
              </div>

              {/* Cryptocurrency Addresses */}
              <div className="border-b border-gray-200 dark:border-slate-700 pb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Cryptocurrency Addresses</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Bitcoin Address', key: 'bitcoinAddress' },
                    { label: 'Ethereum Address', key: 'ethereumAddress' },
                    { label: 'USDT Address (TRC20)', key: 'usdtAddress' },
                  ].map(({ label, key }) => (
                    <div key={key} className="flex gap-2">
                      <div className="flex-1">
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                          {label}
                        </label>
                        <input
                          type="text"
                          value={settings[key as keyof typeof settings]}
                          onChange={(e) =>
                            setSettings({ ...settings, [key]: e.target.value })
                          }
                          className="w-full px-4 py-2 rounded-lg border-2 border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900"
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          onClick={() => handleCopyAddress(settings[key as keyof typeof settings])}
                          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-bold transition-colors flex items-center gap-2"
                        >
                          <Copy className="w-4 h-4" />
                          Copy
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Withdrawal Settings */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Withdrawal Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                      Withdrawal Fee (%)
                    </label>
                    <input
                      type="number"
                      value={settings.withdrawalFee}
                      onChange={(e) =>
                        setSettings({ ...settings, withdrawalFee: parseFloat(e.target.value) })
                      }
                      className="w-full px-4 py-2 rounded-lg border-2 border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                      Max Withdrawal ($)
                    </label>
                    <input
                      type="number"
                      value={settings.maxWithdrawal}
                      onChange={(e) =>
                        setSettings({ ...settings, maxWithdrawal: parseFloat(e.target.value) })
                      }
                      className="w-full px-4 py-2 rounded-lg border-2 border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleUpdateSettings}
              className="mt-6 w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition-colors"
            >
              Save Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* Withdrawal Card Component */
interface WithdrawalCardProps {
  withdrawal: Withdrawal;
  isExpanded: boolean;
  onToggle: () => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

const WithdrawalCard: React.FC<WithdrawalCardProps> = ({
  withdrawal,
  isExpanded,
  onToggle,
  onApprove,
  onReject,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200';
      case 'approved':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200';
      case 'rejected':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200';
      default:
        return 'bg-gray-100 dark:bg-gray-900/30';
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-start cursor-pointer" onClick={onToggle}>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="font-bold text-gray-900 dark:text-white">{withdrawal.id}</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(withdrawal.status)}`}>
              {withdrawal.status.toUpperCase()}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {withdrawal.userEmail} • ${withdrawal.amount.toLocaleString()} {withdrawal.network.toUpperCase()}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            {new Date(withdrawal.timestamp).toLocaleString()}
          </p>
        </div>
        <Eye className="w-5 h-5 text-gray-400" />
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700 space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-400">Address</p>
              <p className="text-sm font-mono break-all text-gray-900 dark:text-white">
                {withdrawal.address}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-400">Amount</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                ${withdrawal.amount.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Payment Screenshot */}
          {withdrawal.screenshotUrl && (
            <div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-400 mb-2">Payment Proof Screenshot</p>
              <div className="relative group">
                <img
                  src={withdrawal.screenshotUrl}
                  alt="Payment proof"
                  className="w-full h-40 object-cover rounded-lg border-2 border-gray-300 dark:border-slate-600"
                />
                <a
                  href={withdrawal.screenshotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-2 right-2 bg-white dark:bg-slate-800 p-2 rounded-lg shadow-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <ExternalLink className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </a>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                Uploaded: {new Date(withdrawal.screenshotUploadedAt!).toLocaleString()}
              </p>
            </div>
          )}

          {withdrawal.transactionHash && (
            <div>
              <p className="text-xs font-bold text-gray-600 dark:text-gray-400">Transaction Hash</p>
              <p className="text-sm font-mono break-all text-green-600 dark:text-green-400">
                {withdrawal.transactionHash}
              </p>
            </div>
          )}

          {withdrawal.status === 'pending' && onApprove && onReject && (
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => onApprove(withdrawal.id)}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition-colors"
              >
                ✓ Approve
              </button>
              <button
                onClick={() => onReject(withdrawal.id)}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors"
              >
                ✗ Reject
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
