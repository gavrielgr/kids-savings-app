import { useState, useEffect } from 'react';
import { Plus, Target, User, Settings, Calendar, Trophy } from 'lucide-react';

// Type definitions
interface Transaction {
  id: number;
  amount: number;
  type: 'deposit' | 'withdraw';
  date: string;
  description: string;
}

interface Goal {
  id: number;
  name: string;
  targetAmount: number;
  emoji: string;
  deadline: string | null;
  createdAt: string;
}

interface Profile {
  balance: number;
  monthlyInterestRate: number;
  allowanceType: 'none' | 'weekly' | 'monthly';
  allowanceAmount: number;
  goals: Goal[];
  transactions: Transaction[];
  achievements: string[];
  level: number;
  xp: number;
  avatar: string;
  gender: 'male' | 'female';
  lastUpdate: string;
}

interface Profiles {
  [key: string]: Profile;
}

interface Achievement {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

interface NewGoal {
  name: string;
  amount: string;
  emoji: string;
  deadline: string;
  timeType: 'days' | 'weeks';
}

interface TimeRemaining {
  expired?: boolean;
  days?: number;
  weeks?: number;
  text: string;
}

const KidsSavingsApp = () => {
  // Helper functions
  const getLevel = (xp: number): number => Math.floor((xp || 0) / 100) + 1;
  const getLevelProgress = (xp: number): number => ((xp || 0) % 100);

  // All state variables properly declared at the top
  const [profiles, setProfiles] = useState<Profiles>({});
  const [currentProfile, setCurrentProfile] = useState<string | null>(null);
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [transactionAmount, setTransactionAmount] = useState('');
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [newGoal, setNewGoal] = useState<NewGoal>({ 
    name: '', 
    amount: '', 
    emoji: '🎮', 
    deadline: '', 
    timeType: 'days' 
  });
  const [moneyAnimation, setMoneyAnimation] = useState(false);
  const [achievementPopup] = useState<Achievement | null>(null);
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);

  const goalEmojis = ['🎮', '🚲', '🎸', '📱', '👟', '🎨', '📚', '🏀', '🎯', '🧸'];
  
  // The Loud House avatars
  const loudHouseAvatars = {
    'lincoln': { emoji: '👦', name: 'לינקולן' },
    'lori': { emoji: '👱‍♀️', name: 'לורי' },
    'leni': { emoji: '👸', name: 'לני' },
    'luna': { emoji: '🎸', name: 'לונה' },
    'luan': { emoji: '🤡', name: 'לואן' },
    'lynn': { emoji: '⚽', name: 'לין' },
    'lucy': { emoji: '🖤', name: 'לוסי' },
    'lola': { emoji: '👑', name: 'לולה' },
    'lana': { emoji: '🐸', name: 'לנה' },
    'lisa': { emoji: '🤓', name: 'ליסה' },
    'lily': { emoji: '🍼', name: 'לילי' }
  } as const;
  
  const achievements: Achievement[] = [
    { id: 'first_deposit', name: 'הפקדה ראשונה!', emoji: '🌟', description: 'הפקדת כסף בפעם הראשונה' },
    { id: 'big_saver', name: 'חוסך גדול', emoji: '💎', description: 'חסכת יותר מ-100 שקל' },
    { id: 'goal_master', name: 'מאסטר מטרות', emoji: '🏆', description: 'השגת 3 מטרות חיסכון' },
    { id: 'growth_genius', name: 'גאון הצמיחה', emoji: '🚀', description: 'הכסף שלך גדל בריבית 5 פעמים' }
  ];

  const getGenderText = (profile: Profile, maleText: string, femaleText: string): string => {
    return profile?.gender === 'female' ? femaleText : maleText;
  };

  // Initialize with sample data if empty
  useEffect(() => {
    const savedProfiles = localStorage.getItem('kidsSavingsProfiles');
    if (savedProfiles) {
      try {
        const parsedProfiles = JSON.parse(savedProfiles);
        setProfiles(parsedProfiles);
        const savedCurrentProfile = localStorage.getItem('currentProfile');
        if (savedCurrentProfile && parsedProfiles[savedCurrentProfile]) {
          setCurrentProfile(savedCurrentProfile);
        }
      } catch (error) {
        console.log('Error loading saved data');
      }
    }
  }, []);

  useEffect(() => {
    if (Object.keys(profiles).length > 0) {
      localStorage.setItem('kidsSavingsProfiles', JSON.stringify(profiles));
      if (currentProfile) {
        localStorage.setItem('currentProfile', currentProfile);
      }
    }
  }, [profiles, currentProfile]);

  const createProfile = () => {
    if (!newProfileName.trim()) return;
    
    const newProfileData: Profile = {
      balance: 0,
      monthlyInterestRate: 0.02,
      allowanceType: 'none',
      allowanceAmount: 0,
      goals: [],
      transactions: [],
      achievements: [],
      level: 1,
      xp: 0,
      avatar: 'lincoln',
      gender: 'male',
      lastUpdate: new Date().toISOString()
    };
    
    setProfiles(prev => ({
      ...prev,
      [newProfileName]: newProfileData
    }));
    
    setCurrentProfile(newProfileName);
    setShowAvatarSelector(true);
    setNewProfileName('');
    setShowAddProfile(false);
  };

  const addTransaction = (amount: string, type: 'deposit' | 'withdraw') => {
    if (!currentProfile || !amount) return;
    
    const numAmount = parseFloat(amount);
    const newTransaction: Transaction = {
      id: Date.now(),
      amount: numAmount,
      type: type,
      date: new Date().toISOString(),
      description: type === 'deposit' ? 'הפקדה' : 'משיכה'
    };

    setProfiles(prev => {
      const currentProfileData = prev[currentProfile];
      if (!currentProfileData) return prev;

      const updatedProfile: Profile = {
        ...currentProfileData,
        balance: type === 'deposit' 
          ? currentProfileData.balance + numAmount 
          : Math.max(0, currentProfileData.balance - numAmount),
        transactions: [newTransaction, ...currentProfileData.transactions.slice(0, 9)],
        xp: currentProfileData.xp + (type === 'deposit' ? 10 : 0)
      };

      return {
        ...prev,
        [currentProfile]: updatedProfile
      };
    });

    if (type === 'deposit') {
      setMoneyAnimation(true);
      setTimeout(() => setMoneyAnimation(false), 1000);
    }

    setTransactionAmount('');
  };

  const addGoal = () => {
    if (!currentProfile || !newGoal.name.trim() || !newGoal.amount) return;
    
    let deadlineDate: string | null = null;
    if (newGoal.deadline && parseInt(newGoal.deadline) > 0) {
      const days = newGoal.timeType === 'weeks' ? parseInt(newGoal.deadline) * 7 : parseInt(newGoal.deadline);
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + days);
      deadlineDate = deadline.toISOString();
    }
    
    const goalData: Goal = {
      id: Date.now(),
      name: newGoal.name,
      targetAmount: parseFloat(newGoal.amount),
      emoji: newGoal.emoji,
      deadline: deadlineDate,
      createdAt: new Date().toISOString()
    };

    setProfiles(prev => {
      const currentProfileData = prev[currentProfile];
      if (!currentProfileData) return prev;

      return {
        ...prev,
        [currentProfile]: {
          ...currentProfileData,
          goals: [...currentProfileData.goals, goalData],
          xp: currentProfileData.xp + 20
        }
      };
    });

    setNewGoal({ name: '', amount: '', emoji: '🎮', deadline: '', timeType: 'days' });
    setShowGoalForm(false);
  };

  const removeGoal = (goalId: number) => {
    if (!currentProfile) return;
    
    setProfiles(prev => {
      const currentProfileData = prev[currentProfile];
      if (!currentProfileData) return prev;

      return {
        ...prev,
        [currentProfile]: {
          ...currentProfileData,
          goals: currentProfileData.goals.filter(goal => goal.id !== goalId)
        }
      };
    });
  };

  const updateAvatar = (avatarKey: string) => {
    if (!currentProfile) return;
    
    setProfiles(prev => {
      const currentProfileData = prev[currentProfile];
      if (!currentProfileData) return prev;

      return {
        ...prev,
        [currentProfile]: {
          ...currentProfileData,
          avatar: avatarKey
        }
      };
    });
    setShowAvatarSelector(false);
  };

  const updateGender = (gender: 'male' | 'female') => {
    if (!currentProfile) return;
    
    setProfiles(prev => {
      const currentProfileData = prev[currentProfile];
      if (!currentProfileData) return prev;

      return {
        ...prev,
        [currentProfile]: {
          ...currentProfileData,
          gender: gender
        }
      };
    });
  };

  const updateSettings = (field: keyof Profile, value: any) => {
    if (!currentProfile) return;
    
    setProfiles(prev => {
      const currentProfileData = prev[currentProfile];
      if (!currentProfileData) return prev;

      return {
        ...prev,
        [currentProfile]: {
          ...currentProfileData,
          [field]: value
        }
      };
    });
  };

  const calculateProjectedGrowth = (months: number): number => {
    if (!currentProfile) return 0;
    const profile = profiles[currentProfile];
    if (!profile) return 0;
    
    let projected = profile.balance;
    const interestRate = profile.monthlyInterestRate || 0.02;
    const allowanceAmount = profile.allowanceAmount || 0;
    const allowanceMultiplier = profile.allowanceType === 'weekly' ? 4.33 : profile.allowanceType === 'monthly' ? 1 : 0;
    
    for (let i = 0; i < months; i++) {
      projected = projected * (1 + interestRate) + (allowanceAmount * allowanceMultiplier);
    }
    return Math.round(projected);
  };

  const getMoneyTreeSize = (balance: number) => {
    if (balance < 50) return { tree: '🌱', size: 'text-4xl', label: 'נבט כסף', coins: 1 };
    if (balance < 200) return { tree: '🌿', size: 'text-5xl', label: 'עץ צעיר', coins: 3 };
    if (balance < 500) return { tree: '🌳', size: 'text-6xl', label: 'עץ כסף', coins: 5 };
    if (balance < 1000) return { tree: '🎄', size: 'text-7xl', label: 'עץ זהב', coins: 8 };
    return { tree: '🏝️', size: 'text-8xl', label: 'אי אוצרות!', coins: 12 };
  };

  const getTimeRemaining = (deadline: string | null): TimeRemaining | null => {
    if (!deadline) return null;
    
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - now.getTime();
    
    if (diffTime <= 0) return { expired: true, text: 'הזמן נגמר!' };
    
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return { days: 1, text: 'יום אחד!' };
    if (diffDays < 7) return { days: diffDays, text: `${diffDays} ימים` };
    
    const weeks = Math.floor(diffDays / 7);
    const remainingDays = diffDays % 7;
    
    if (weeks === 1 && remainingDays === 0) return { weeks: 1, text: 'שבוע אחד!' };
    if (weeks === 1) return { weeks: 1, days: remainingDays, text: `שבוע ו-${remainingDays} ימים` };
    if (remainingDays === 0) return { weeks, text: `${weeks} שבועות` };
    
    return { weeks, days: remainingDays, text: `${weeks} שבועות ו-${remainingDays} ימים` };
  };

  if (!currentProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 p-6 relative overflow-hidden" dir="rtl">
        {/* Floating money animations */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(25)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce opacity-70"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
                fontSize: `${16 + Math.random() * 16}px`
              }}
            >
              💰
            </div>
          ))}
        </div>

        <div className="max-w-md mx-auto relative z-10">
          <div className="text-center mb-10">
            <div className="text-8xl mb-6 animate-pulse">🏦✨</div>
            <h1 className="text-5xl font-black text-white mb-4 drop-shadow-2xl tracking-wide">בנק הילדים</h1>
            <p className="text-white text-2xl font-bold drop-shadow-lg">המקום שבו הכסף שלך גדל!</p>
          </div>

          <div className="space-y-6">
            {Object.keys(profiles).map(profileName => {
              const profile = profiles[profileName];
              const moneyTree = getMoneyTreeSize(profile.balance);
              const level = getLevel(profile.xp);
              const avatarKey = profile.avatar || 'lincoln';
              
              return (
                <button
                  key={profileName}
                  onClick={() => setCurrentProfile(profileName)}
                  className="w-full bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all transform hover:scale-105 hover:bg-gradient-to-r hover:from-white hover:to-blue-50 border-4 border-yellow-300"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <div className={`${moneyTree.size} mb-3`}>{moneyTree.tree}</div>
                      <div className="text-sm font-bold text-purple-600">{moneyTree.label}</div>
                    </div>
                    <div className="text-center flex-1">
                      <div className="text-6xl mb-2">{loudHouseAvatars[avatarKey as keyof typeof loudHouseAvatars].emoji}</div>
                      <div className="text-sm font-bold text-gray-600">{loudHouseAvatars[avatarKey as keyof typeof loudHouseAvatars].name}</div>
                    </div>
                    <div className="text-right flex-1 ml-6">
                      <div className="flex items-center justify-end gap-3 mb-2">
                        <span className="text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full font-black">
                          רמה {level}
                        </span>
                        <h3 className="font-black text-2xl text-gray-800">{profileName}</h3>
                      </div>
                      <div className="text-4xl font-black bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        ₪{profile.balance.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-600 font-bold mt-1">
                        {profile.achievements.length} הישגים 🏆
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}

            {showAddProfile ? (
              <div className="bg-white rounded-3xl p-8 shadow-2xl border-4 border-green-300">
                <div className="text-6xl text-center mb-6">🧒✨</div>
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="איך קוראים לך?"
                  className="w-full p-6 border-0 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl mb-6 text-center text-2xl font-bold shadow-inner border-4 border-blue-200"
                  dir="rtl"
                />
                <div className="flex gap-4">
                  <button
                    onClick={createProfile}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 px-8 rounded-2xl font-black text-xl hover:from-green-600 hover:to-emerald-600 transform hover:scale-105 transition-all shadow-lg"
                  >
                    בוא נתחיל! 🚀
                  </button>
                  <button
                    onClick={() => {
                      setShowAddProfile(false);
                      setNewProfileName('');
                    }}
                    className="flex-1 bg-gray-300 text-gray-700 py-4 px-8 rounded-2xl font-black text-xl hover:bg-gray-400 transform hover:scale-105 transition-all"
                  >
                    ביטול
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddProfile(true)}
                className="w-full bg-white/20 backdrop-blur-sm border-4 border-white/40 rounded-3xl p-8 text-white font-black hover:bg-white/30 transition-all transform hover:scale-105 shadow-lg"
              >
                <div className="text-5xl mb-4">➕🧒</div>
                <div className="text-2xl">הוסף חבר חדש!</div>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const profile = profiles[currentProfile];
  if (!profile) return null;
  
  const moneyTree = getMoneyTreeSize(profile.balance);
  const level = getLevel(profile.xp);
  const levelProgress = getLevelProgress(profile.xp);
  const avatarKey = profile.avatar || 'lincoln';

  if (showSettings) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 p-6" dir="rtl">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-8 border-4 border-yellow-300">
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={() => setShowSettings(false)}
                className="bg-gray-200 p-4 rounded-2xl hover:bg-gray-300 transform hover:scale-105 transition-all font-bold text-lg"
              >
                ← חזור
              </button>
              <div className="text-center">
                <div className="text-5xl mb-2">⚙️</div>
                <h2 className="text-2xl font-black">הגדרות הבנק</h2>
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-gradient-to-r from-blue-100 to-purple-100 p-6 rounded-2xl border-2 border-blue-300">
                <label className="block text-lg font-black mb-4 flex items-center gap-3">
                  📈 כמה הכסף יגדל כל חודש (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={(profile.monthlyInterestRate * 100).toFixed(2)}
                  onChange={(e) => updateSettings('monthlyInterestRate', parseFloat(e.target.value) / 100)}
                  className="w-full p-4 border-0 bg-white rounded-2xl text-center text-2xl font-black shadow-inner"
                />
              </div>

              <div className="bg-gradient-to-r from-green-100 to-blue-100 p-6 rounded-2xl border-2 border-green-300">
                <label className="block text-lg font-black mb-4 flex items-center gap-3">
                  💸 דמי כיס אוטומטיים
                </label>
                <select
                  value={profile.allowanceType}
                  onChange={(e) => updateSettings('allowanceType', e.target.value as 'none' | 'weekly' | 'monthly')}
                  className="w-full p-4 border-0 bg-white rounded-2xl text-center font-black text-lg shadow-inner"
                >
                  <option value="none">ללא דמי כיס</option>
                  <option value="weekly">שבועי 📅</option>
                  <option value="monthly">חודשי 🗓️</option>
                </select>
              </div>

              {profile.allowanceType !== 'none' && (
                <div className="bg-gradient-to-r from-yellow-100 to-orange-100 p-6 rounded-2xl border-2 border-yellow-300">
                  <label className="block text-lg font-black mb-4 flex items-center gap-3">
                    💰 סכום דמי כיס
                  </label>
                  <input
                    type="number"
                    value={profile.allowanceAmount}
                    onChange={(e) => updateSettings('allowanceAmount', parseFloat(e.target.value) || 0)}
                    className="w-full p-4 border-0 bg-white rounded-2xl text-center text-2xl font-black shadow-inner"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 p-4 relative overflow-hidden" dir="rtl">
      {/* Achievement Popup */}
      {achievementPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-10 text-center max-w-sm mx-auto transform animate-bounce shadow-2xl border-4 border-yellow-300">
            <div className="text-8xl mb-6">{achievementPopup.emoji}</div>
            <h3 className="text-3xl font-black mb-4 text-purple-600">הישג חדש!</h3>
            <h4 className="text-2xl font-black mb-4">{achievementPopup.name}</h4>
            <p className="text-gray-600 mb-6 text-lg font-bold">{achievementPopup.description}</p>
            <div className="text-5xl">🎉✨</div>
          </div>
        </div>
      )}

      {/* Avatar Selector */}
      {showAvatarSelector && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-lg mx-auto shadow-2xl border-4 border-blue-400">
            <div className="text-center mb-6">
              <h3 className="text-3xl font-black mb-4 text-blue-600">בחר את הדמות שלך!</h3>
              <p className="text-lg font-bold text-gray-600">מ"הבית הרועש"</p>
            </div>
            
            <div className="mb-6">
              <div className="flex gap-4 mb-4">
                <button
                  onClick={() => updateGender('male')}
                  className={`flex-1 py-3 px-6 rounded-2xl font-black text-lg transition-all ${
                    profile?.gender === 'male' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  👦 בן
                </button>
                <button
                  onClick={() => updateGender('female')}
                  className={`flex-1 py-3 px-6 rounded-2xl font-black text-lg transition-all ${
                    profile?.gender === 'female' 
                      ? 'bg-pink-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  👧 בת
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-6">
              {Object.entries(loudHouseAvatars).map(([key, avatar]) => (
                <button
                  key={key}
                  onClick={() => updateAvatar(key)}
                  className={`p-4 rounded-2xl transition-all border-4 ${
                    profile?.avatar === key
                      ? 'bg-blue-500 text-white border-blue-600 transform scale-110'
                      : 'bg-white hover:bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="text-4xl mb-2">{avatar.emoji}</div>
                  <div className="text-xs font-bold">{avatar.name}</div>
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowAvatarSelector(false)}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-2xl font-black text-xl hover:from-green-600 hover:to-emerald-600 transform hover:scale-105 transition-all shadow-lg"
            >
              סיימתי! 🎉
            </button>
          </div>
        </div>
      )}

      <div className="max-w-md mx-auto space-y-6 relative z-10">
        {/* Header with Name and Level */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentProfile(null)}
            className="bg-white/30 backdrop-blur-sm p-4 rounded-2xl text-white hover:bg-white/40 transform hover:scale-105 transition-all shadow-lg"
          >
            <User className="w-6 h-6" />
          </button>
          <div className="text-center flex-1">
            <div className="text-6xl mb-2">{loudHouseAvatars[avatarKey as keyof typeof loudHouseAvatars].emoji}</div>
            <h1 className="text-3xl font-black text-white drop-shadow-lg">{currentProfile}</h1>
            <div className="flex items-center gap-3 justify-center mt-2">
              <span className="text-lg text-white/90 font-bold">רמה {level}</span>
              <div className="w-24 bg-white/20 rounded-full h-3 border-2 border-white/40">
                <div 
                  className="bg-gradient-to-r from-yellow-400 to-orange-400 h-full rounded-full transition-all duration-500 shadow-inner"
                  style={{ width: `${levelProgress}%` }}
                ></div>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAvatarSelector(true)}
              className="bg-white/30 backdrop-blur-sm p-4 rounded-2xl text-white hover:bg-white/40 transform hover:scale-105 transition-all shadow-lg"
            >
              <div className="text-2xl">{loudHouseAvatars[avatarKey as keyof typeof loudHouseAvatars].emoji}</div>
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="bg-white/30 backdrop-blur-sm p-4 rounded-2xl text-white hover:bg-white/40 transform hover:scale-105 transition-all shadow-lg"
            >
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Main Money Display with Cartoon Tree */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 text-center relative overflow-hidden border-4 border-yellow-300">
          <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 opacity-60"></div>
          <div className="relative z-10">
            {/* Cartoon Money Tree with Gold Coins */}
            <div className="relative mb-6">
              <div className={`${moneyTree.size} ${moneyAnimation ? 'animate-pulse scale-110' : ''} transition-all duration-500`}>
                {moneyTree.tree}
              </div>
              {/* Floating gold coins around tree */}
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(moneyTree.coins)].map((_, i) => (
                  <div
                    key={i}
                    className={`absolute text-2xl ${moneyAnimation ? 'animate-bounce' : 'animate-pulse'}`}
                    style={{
                      left: `${20 + Math.random() * 60}%`,
                      top: `${10 + Math.random() * 70}%`,
                      animationDelay: `${Math.random() * 1}s`
                    }}
                  >
                    🪙
                  </div>
                ))}
              </div>
            </div>
            
            <div className="text-sm font-bold text-purple-600 mb-3 text-lg">{moneyTree.label}</div>
            <div className={`text-6xl font-black mb-6 ${moneyAnimation ? 'animate-bounce' : ''} bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent drop-shadow-lg`}>
              ₪{profile.balance.toLocaleString()}
            </div>
            
            {/* Amount Input */}
            <div className="mb-6">
              <input
                type="number"
                value={transactionAmount}
                onChange={(e) => setTransactionAmount(e.target.value)}
                placeholder="כמה כסף?"
                className="w-full p-6 border-0 bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl text-center font-black text-2xl shadow-inner border-4 border-gray-200"
                dir="rtl"
              />
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => addTransaction(transactionAmount, 'deposit')}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-6 px-8 rounded-3xl font-black text-xl hover:from-green-600 hover:to-emerald-600 flex items-center justify-center gap-3 transform hover:scale-105 transition-all shadow-xl border-2 border-green-600"
              >
                <Plus className="w-8 h-8" />
                הכנס כסף
              </button>
              <button
                onClick={() => addTransaction(transactionAmount, 'withdraw')}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-6 px-8 rounded-3xl font-black text-xl hover:from-orange-600 hover:to-red-600 flex items-center justify-center gap-3 transform hover:scale-105 transition-all shadow-xl border-2 border-red-600"
              >
                <div className="text-2xl">💰</div>
                קח כסף
              </button>
            </div>
          </div>
        </div>

        {/* Growth Projection */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 border-4 border-purple-300">
          <div className="flex items-center gap-3 mb-6 justify-center">
            <h3 className="font-black text-2xl text-center">✨ תראה איך הכסף שלך גדל! ✨</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-gradient-to-br from-yellow-200 to-orange-200 p-6 rounded-3xl border-4 border-yellow-400 transform hover:scale-105 transition-all">
              <div className="text-4xl mb-3">☀️</div>
              <div className="text-xs font-bold text-gray-600 mb-2">6 חודשים</div>
              <div className="font-black text-xl text-orange-700">₪{calculateProjectedGrowth(6).toLocaleString()}</div>
            </div>
            <div className="bg-gradient-to-br from-green-200 to-emerald-200 p-6 rounded-3xl border-4 border-green-400 transform hover:scale-105 transition-all">
              <div className="text-4xl mb-3">🚀</div>
              <div className="text-xs font-bold text-gray-600 mb-2">שנה</div>
              <div className="font-black text-xl text-green-700">₪{calculateProjectedGrowth(12).toLocaleString()}</div>
            </div>
            <div className="bg-gradient-to-br from-purple-200 to-pink-200 p-6 rounded-3xl border-4 border-purple-400 transform hover:scale-105 transition-all">
              <div className="text-4xl mb-3">💎</div>
              <div className="text-xs font-bold text-gray-600 mb-2">שנתיים</div>
              <div className="font-black text-xl text-purple-700">₪{calculateProjectedGrowth(24).toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Goals Section */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 border-4 border-blue-300">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setShowGoalForm(!showGoalForm)}
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-2xl text-lg font-black hover:from-blue-600 hover:to-purple-600 transform hover:scale-105 transition-all shadow-lg"
            >
              + מטרה חדשה
            </button>
            <div className="flex items-center gap-3">
              <Target className="w-8 h-8 text-blue-500" />
              <h3 className="font-black text-2xl">המטרות שלי</h3>
            </div>
          </div>

          {showGoalForm && (
            <div className="mb-8 p-8 bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl border-4 border-blue-300">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">🎯</div>
                <h4 className="font-black text-xl">
                  {getGenderText(profile, 'על מה אתה רוצה לחסוך?', 'על מה את רוצה לחסוך?')}
                </h4>
              </div>
              
              <div className="grid grid-cols-5 gap-3 mb-6">
                {goalEmojis.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => setNewGoal(prev => ({ ...prev, emoji }))}
                    className={`p-4 rounded-2xl text-3xl transition-all border-4 ${
                      newGoal.emoji === emoji 
                        ? 'bg-blue-500 text-white transform scale-110 border-blue-600' 
                        : 'bg-white hover:bg-gray-50 border-gray-200'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              
              <input
                type="text"
                value={newGoal.name}
                onChange={(e) => setNewGoal(prev => ({ ...prev, name: e.target.value }))}
                placeholder={getGenderText(profile, 'מה אתה רוצה לקנות?', 'מה את רוצה לקנות?')}
                className="w-full p-6 border-0 bg-white rounded-2xl mb-4 text-center font-bold text-lg shadow-inner border-4 border-gray-200"
                dir="rtl"
              />
              <input
                type="number"
                value={newGoal.amount}
                onChange={(e) => setNewGoal(prev => ({ ...prev, amount: e.target.value }))}
                placeholder="כמה זה עולה? (₪)"
                className="w-full p-6 border-0 bg-white rounded-2xl mb-4 text-center font-bold text-lg shadow-inner border-4 border-gray-200"
              />
              
              {/* Time Countdown Section */}
              <div className="bg-gradient-to-r from-orange-50 to-pink-50 p-6 rounded-2xl mb-6 border-4 border-orange-200">
                <div className="text-center mb-4">
                  <div className="text-3xl mb-2">⏰</div>
                  <h5 className="font-black text-lg">רוצה להוסיף ספירה לאחור?</h5>
                  <p className="text-sm text-gray-600 font-bold">כמה זמן יש לך להגיע למטרה?</p>
                </div>
                
                <div className="flex gap-3 mb-4">
                  <input
                    type="number"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, deadline: e.target.value }))}
                    placeholder="כמה?"
                    className="flex-1 p-4 border-0 bg-white rounded-xl text-center font-bold text-lg shadow-inner border-2 border-gray-200"
                  />
                  <select
                    value={newGoal.timeType}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, timeType: e.target.value as 'days' | 'weeks' }))}
                    className="flex-1 p-4 border-0 bg-white rounded-xl text-center font-bold text-lg shadow-inner border-2 border-gray-200"
                  >
                    <option value="days">ימים</option>
                    <option value="weeks">שבועות</option>
                  </select>
                </div>
                
                <p className="text-xs text-center text-gray-500">אופציונלי - אפשר להשאיר ריק</p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={addGoal}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-2xl font-black text-lg hover:from-green-600 hover:to-emerald-600 transform hover:scale-105 transition-all shadow-lg"
                >
                  שמור מטרה! 💫
                </button>
                <button
                  onClick={() => setShowGoalForm(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-4 rounded-2xl font-black text-lg hover:bg-gray-400 transform hover:scale-105 transition-all"
                >
                  ביטול
                </button>
              </div>
            </div>
          )}

          {profile.goals.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <div className="text-7xl mb-6">🎁💭</div>
              <p className="text-2xl font-black mb-2">
                {getGenderText(profile, 'על מה אתה חולם?', 'על מה את חולמת?')}
              </p>
              <p className="text-lg font-bold">הוסף מטרת חיסכון ותראה איך הכסף שלך מתקרב אליה!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {profile.goals.map(goal => {
                const progress = Math.min((profile.balance / goal.targetAmount) * 100, 100);
                const isCompleted = progress >= 100;
                const timeRemaining = getTimeRemaining(goal.deadline);
                const isExpired = timeRemaining?.expired;
                
                return (
                  <div key={goal.id} className={`border-4 ${
                    isCompleted ? 'border-green-400 bg-green-100' : 
                    isExpired ? 'border-red-400 bg-red-100' :
                    'border-gray-300 bg-white'
                  } rounded-3xl p-6 transition-all ${isCompleted ? 'animate-pulse' : ''} relative`}>
                    <button
                      onClick={() => removeGoal(goal.id)}
                      className="absolute top-2 left-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-all text-sm font-bold"
                    >
                      ×
                    </button>
                    
                    {/* Goal Header */}
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-black text-gray-600">₪{goal.targetAmount.toLocaleString()}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-4xl">{goal.emoji}</span>
                        <span className="font-black text-2xl">{goal.name}</span>
                      </div>
                    </div>
                    
                    {/* Time Countdown */}
                    {timeRemaining && (
                      <div className={`text-center mb-4 p-3 rounded-2xl ${
                        isExpired ? 'bg-red-200 border-2 border-red-300' :
                        (timeRemaining.days && timeRemaining.days <= 3) ? 'bg-orange-200 border-2 border-orange-300' :
                        'bg-blue-200 border-2 border-blue-300'
                      }`}>
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <span className="text-2xl">
                            {isExpired ? '⏰💥' : (timeRemaining.days && timeRemaining.days <= 3) ? '⏰🔥' : '⏰✨'}
                          </span>
                          <span className={`font-black text-lg ${
                            isExpired ? 'text-red-700' :
                            (timeRemaining.days && timeRemaining.days <= 3) ? 'text-orange-700' :
                            'text-blue-700'
                          }`}>
                            {timeRemaining.text}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-gray-600">
                          {isExpired ? 'הזמן נגמר! אבל עדיין אפשר להמשיך לחסוך' :
                           (timeRemaining.days && timeRemaining.days <= 3) ? 'זמן אוזל! צריך לזרז' :
                           'יש עוד הרבה זמן'}
                        </div>
                      </div>
                    )}
                    
                    {/* Money Progress Bar */}
                    <div className="w-full bg-gray-300 rounded-full h-6 mb-4 overflow-hidden border-2 border-gray-400">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          isCompleted 
                            ? 'bg-gradient-to-r from-green-400 via-green-500 to-emerald-500 animate-pulse' 
                            : isExpired 
                            ? 'bg-gradient-to-r from-red-400 to-orange-500'
                            : 'bg-gradient-to-r from-blue-400 to-purple-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    
                    {/* Goal Status */}
                    <div className="text-center">
                      {isCompleted ? (
                        <div className="font-black text-green-600 text-2xl">
                          {getGenderText(profile, '🎉 אתה יכול לקנות את זה! 🎉', '🎉 את יכולה לקנות את זה! 🎉')}
                        </div>
                      ) : isExpired ? (
                        <div className="font-black text-red-600 text-xl">
                          ⏰ הזמן נגמר! עוד ₪{(goal.targetAmount - profile.balance).toLocaleString()} להגיע למטרה
                        </div>
                      ) : (
                        <span className="text-gray-600 font-black text-lg">
                          עוד ₪{(goal.targetAmount - profile.balance).toLocaleString()} וזה שלך!
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Achievements */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 border-4 border-yellow-300">
          <div className="flex items-center gap-3 mb-6 justify-center">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <h3 className="font-black text-2xl">ההישגים שלי</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {achievements.map(achievement => {
              const isEarned = profile.achievements.includes(achievement.id);
              return (
                <div key={achievement.id} className={`p-6 rounded-3xl text-center transition-all border-4 ${
                  isEarned 
                    ? 'bg-gradient-to-br from-yellow-200 to-orange-200 border-yellow-400' 
                    : 'bg-gray-200 border-gray-300 opacity-60'
                }`}>
                  <div className={`text-5xl mb-3 ${isEarned ? '' : 'grayscale'}`}>
                    {achievement.emoji}
                  </div>
                  <div className={`text-lg font-black ${isEarned ? 'text-orange-600' : 'text-gray-500'}`}>
                    {achievement.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Transactions */}
        {profile.transactions.length > 0 && (
          <div className="bg-white rounded-3xl shadow-2xl p-8 border-4 border-green-300">
            <h3 className="font-black mb-6 flex items-center gap-3 justify-center text-2xl">
              <Calendar className="w-8 h-8 text-purple-500" />
              פעילות אחרונה
            </h3>
            <div className="space-y-4">
              {profile.transactions.slice(0, 3).map(transaction => (
                <div key={transaction.id} className="flex justify-between items-center p-6 bg-gradient-to-r from-gray-100 to-blue-100 rounded-3xl border-2 border-gray-300">
                  <span className="text-sm text-gray-600 font-bold">
                    {new Date(transaction.date).toLocaleDateString('he-IL')}
                  </span>
                  <div className="text-right">
                    <span className="block font-black text-xl">{transaction.description}</span>
                    <span className={`text-xl font-black ${transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'}`}>
                      {transaction.type === 'deposit' ? '+' : '-'}₪{transaction.amount.toLocaleString()}
                      {transaction.type === 'deposit' ? ' 💰' : ' 💸'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KidsSavingsApp;