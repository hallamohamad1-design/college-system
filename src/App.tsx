/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, type ReactNode, type FormEvent } from 'react';
import { 
  auth, 
  db, 
  handleFirestoreError, 
  OperationType, 
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  googleProvider,
  signOut, 
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp
} from './lib/firebase';
import { 
  validateTimeConstraints, 
  checkRoomAvailability, 
  getSystemTimeSlots,
  type UserRole,
  type TimeSlot,
  type RejectionPayload
} from './lib/bookingEngine';
import { motion, AnimatePresence } from 'motion/react';
import { TopologyDiagram } from './components/TopologyDiagram';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart as RePieChart,
  Pie
} from 'recharts';
import { 
  Layout, 
  ShieldCheck, 
  Database, 
  Zap, 
  LogIn, 
  LogOut, 
  User, 
  Clock, 
  Trash2, 
  Check, 
  X, 
  Sparkles,
  PlayCircle,
  AlertTriangle,
  CheckCircle2,
  PlusCircle,
  Users,
  FileText,
  BarChart3,
  TrendingUp,
  Award,
  Building2
} from 'lucide-react';

interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
  employeeId: string;
  regNumber: string;
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [user, setUser] = useState<AppUser | null>(null);
  useEffect(() => {
    // 10 second intro timer
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 10000);
    return () => clearTimeout(timer);
  }, []);

  const [isAuthReady, setIsAuthReady] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'success' | 'failed'>('testing');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [ramadanMode, setRamadanMode] = useState(false);
  
  // Test Bench State
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [bookingType, setBookingType] = useState<'Exceptional' | 'Multi-Purpose'>('Exceptional');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'workbench' | 'rooms' | 'topology' | 'reports'>('workbench');
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly'>('daily');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomNumber, setNewRoomNumber] = useState('');
  const [newRoomCapacity, setNewRoomCapacity] = useState('');
  const [newRoomType, setNewRoomType] = useState<'Lecture' | 'Multi-Purpose'>('Lecture');
  
  // Inventory Filters
  const [inventoryTypeFilter, setInventoryTypeFilter] = useState<string>('all');

  // Auth View State
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authRegNumber, setAuthRegNumber] = useState('');
  const [authMethod, setAuthMethod] = useState<'google' | 'custom'>('google');

  // Confirmation Modal State
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingBooking, setPendingBooking] = useState<any>(null);

  // History Filters & Pagination
  const [historyStatusFilter, setHistoryStatusFilter] = useState<string>('all');
  const [historyStartDate, setHistoryStartDate] = useState<string>('');
  const [historyEndDate, setHistoryEndDate] = useState<string>('');
  const [historyPage, setHistoryPage] = useState(1);
  const itemsPerPage = 5;

  const runTestScenario = async (scenario: any) => {
    setTestResults(prev => ({ ...prev, [scenario.id]: 'running' }));
    
    try {
      // Simulate role temporary
      const originalRole = user?.role;
      // We don't actually switch in state to avoid UI flicker, just use in logic
      
      const testDate = new Date();
      testDate.setHours(testDate.getHours() + scenario.timeOffsetHours);
      
      const slot = slots[0] || { start: '08:30', end: '10:00' };
      
      // 1. Logic Engine Validation
      const validation = validateTimeConstraints(scenario.role as UserRole, testDate, scenario.type);
      
      if (validation.valid) {
        setTestResults(prev => ({ ...prev, [scenario.id]: `PASS: Engine allowed valid request` }));
      } else {
        setTestResults(prev => ({ ...prev, [scenario.id]: `BLOCK: ${validation.message}` }));
      }
    } catch (err: any) {
      setTestResults(prev => ({ ...prev, [scenario.id]: `ERROR: ${err.message}` }));
    }
  };

  useEffect(() => {
    // 1. Auth Sync
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch or create user document
          const userRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userRef);
          
          let role: UserRole = 'Employee';
          let employeeId = `EMP-${firebaseUser.uid.slice(0, 5).toUpperCase()}`;
          let regNumber = '';

          if (userDoc.exists()) {
            const data = userDoc.data();
            role = data.role as UserRole;
            employeeId = data.employeeId;
            regNumber = data.regNumber || '';
          } else {
            // Auto-create profile for demo purposes (Google Auth case)
            regNumber = `REG-${Math.floor(Math.random() * 1000000)}`;
            const name = firebaseUser.displayName || 'Demo User';
            await setDoc(userRef, {
              name,
              email: firebaseUser.email,
              role,
              employeeId,
              regNumber,
              createdAt: serverTimestamp()
            });
          }

          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            role,
            employeeId,
            regNumber
          });
        } catch (err) {
          console.error("User doc fetch error:", err);
          // Still set basic user info even if doc fetch fails (security rules will handle)
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            role: 'Employee',
            employeeId: `EMP-${firebaseUser.uid.slice(0, 5).toUpperCase()}`,
            regNumber: ''
          });
        }
      } else {
        setUser(null);
      }
      setIsAuthReady(true);
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    // 2. Fetch Slots & Settings
    const loadSlots = () => getSystemTimeSlots().then(setSlots);
    loadSlots();

    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setRamadanMode(data.ramadanMode || false);
        // Re-fetch slots whenever settings change (e.g. Ramadan mode toggle)
        loadSlots();
      }
    }, (err) => {
      console.warn("Settings listener error:", err);
    });

    // 3. Fetch Rooms
    const unsubscribeRooms = onSnapshot(collection(db, 'rooms'), (snapshot) => {
      const roomList = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setRooms(roomList);
      
      // Auto-seed if empty (Demo helper)
      if (snapshot.empty && user?.role === 'Admin') {
        console.log("Auto-seeding initial engine data...");
        seedDatabase();
      }
    }, (err) => {
      console.warn("Rooms listener error:", err);
    });

    // 4. Real-time Bookings - Role Aware
    let bQuery;
    if (user.role === 'Admin' || user.role === 'Branch Manager') {
      bQuery = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    } else {
      // Blind Booking: Only see own records
      bQuery = query(
        collection(db, 'bookings'), 
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribeBookings = onSnapshot(bQuery, (snapshot) => {
      setBookings(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      // If we get permission denied, it's likely the simulation role hasn't synced with the DB document record yet
      // or the user is not hallamohamad1@gmail.com and we are trying to access admin views.
      handleFirestoreError(err, OperationType.LIST, 'bookings');
    });

    return () => {
      unsubscribeRooms();
      unsubscribeBookings();
      unsubscribeSettings();
    };
  }, [user?.uid, user?.role]);

  const handleGoogleLogin = async () => {
    try {
      setErrorMsg("");
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCustomAuth = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      if (authMode === 'signup') {
        if (!authUsername || !authRegNumber || !authEmail || !authPassword) {
          throw new Error("All fields are required for signup.");
        }
        
        const credentials = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        const userRef = doc(db, 'users', credentials.user.uid);
        
        const isBotstrapAdmin = authUsername === 'Akram' && authRegNumber === '232425';
        const isBotstrapBranchManager = authUsername === 'faisal' && authRegNumber === '201003';
        const isBotstrapSecretary1 = authUsername === 'rania' && authRegNumber === '251004';
        const isBotstrapSecretary2 = authUsername === 'ali' && authRegNumber === '230042';
        
        let role: UserRole = 'Employee';
        if (isBotstrapAdmin) role = 'Admin';
        if (isBotstrapBranchManager) role = 'Branch Manager';
        if (isBotstrapSecretary1 || isBotstrapSecretary2) role = 'Secretary';

        let empId = `EMP-${credentials.user.uid.slice(0, 5).toUpperCase()}`;
        if (isBotstrapAdmin) empId = 'ADM-AKRAM';
        if (isBotstrapBranchManager) empId = 'BRM-FAISAL';
        if (isBotstrapSecretary1) empId = 'SEC-RANIA';
        if (isBotstrapSecretary2) empId = 'SEC-ALI';

        await setDoc(userRef, {
          name: authUsername,
          email: authEmail,
          role,
          employeeId: empId,
          regNumber: authRegNumber,
          createdAt: serverTimestamp()
        });

      } else {
        if (!authEmail || !authPassword) {
          throw new Error("Email and password are required.");
        }
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => signOut(auth);

  const switchRole = async (newRole: UserRole) => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, { role: newRole });
    setUser({ ...user, role: newRole });
  };

  const toggleRamadanMode = async () => {
    if (user?.role !== 'Admin') return;
    const settingsRef = doc(db, 'settings', 'global');
    const newMode = !ramadanMode;
    await setDoc(settingsRef, { ramadanMode: newMode }, { merge: true });
  };

  const seedDatabase = async () => {
    if (user?.role !== 'Admin') return;
    setIsSubmitting(true);
    try {
      // Seed Rooms
      const rooms = [
        { name: 'Room A202', roomNumber: 'A202', type: 'Lecture', capacity: 45 },
        { name: 'Room A206', roomNumber: 'A206', type: 'Lecture', capacity: 45 },
        { name: 'Room A205', roomNumber: 'A205', type: 'Lecture', capacity: 45 },
        { name: 'Room A106', roomNumber: 'A106', type: 'Lecture', capacity: 45 },
        { name: 'Room A107', roomNumber: 'A107', type: 'Lecture', capacity: 45 },
        { name: 'Room A104', roomNumber: 'A104', type: 'Lecture', capacity: 45 },
        { name: 'Room A105', roomNumber: 'A105', type: 'Lecture', capacity: 45 },
        { name: 'Room A103', roomNumber: 'A103', type: 'Lecture', capacity: 45 },
        { name: 'Room A207', roomNumber: 'A207', type: 'Lecture', capacity: 45 },
        { name: 'Room A302', roomNumber: 'A302', type: 'Lecture', capacity: 45 },
        { name: 'Room A303', roomNumber: 'A303', type: 'Lecture', capacity: 45 },
        { name: 'Room A402', roomNumber: 'A402', type: 'Lecture', capacity: 45 },
        { name: 'Room A404', roomNumber: 'A404', type: 'Lecture', capacity: 45 },
        { name: 'Auditorium 1', roomNumber: '201', type: 'Multi-Purpose', capacity: 150 },
        { name: 'Seminar Room', roomNumber: '202', type: 'Multi-Purpose', capacity: 25 }
      ];
      for (const room of rooms) {
        await setDoc(doc(db, 'rooms', room.name.toLowerCase().replace(/ /g, '-')), room);
      }

      // Seed Slots
      await setDoc(doc(db, 'settings', 'global'), {
        timeSlots: [
          { id: '1', start: '08:30', end: '10:00' },
          { id: '2', start: '10:15', end: '11:45' },
          { id: '3', start: '12:00', end: '13:30' },
          { id: '4', start: '13:45', end: '15:15' }
        ],
        ramadanMode: false
      }, { merge: true });

      alert("Database Seeded Successfully!");
      window.location.reload();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (bookingId: string, status: 'Approved' | 'Rejected') => {
    if (!user || (user.role !== 'Admin' && user.role !== 'Branch Manager')) return;
    
    let rejectionData: RejectionPayload | null = null;
    if (status === 'Rejected') {
      const reason = prompt("Enter Reason for Rejection:");
      if (!reason) return;
      const suggestion = prompt("Enter Alternative Suggestion (Time/Room - Optional):");
      rejectionData = {
        reason,
        alternativeTime: suggestion || undefined
      };
    }

    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      
      // Dual Approval Logic: 
      // Admin Approval -> Status: AdminApproved (Waiting for Manager)
      // Branch Manager Approval -> Status: Approved (Final)
      let finalStatus: string = status;
      if (user.role === 'Admin' && status === 'Approved') {
        finalStatus = 'AdminApproved';
      }

      await updateDoc(bookingRef, {
        status: finalStatus,
        ...(rejectionData && { rejectionReason: rejectionData.reason, suggestedAlternatives: rejectionData })
      });
    } catch (err: any) {
      console.error("[PERMISSION_LOG] Update Status Error:", err);
      setErrorMsg(err.message);
    }
  };

  const deleteBooking = async (id: string) => {
    if (user?.role !== 'Admin') return;
    await deleteDoc(doc(db, 'bookings', id));
  };

  const handleBooking = (e: any) => {
    e.preventDefault();
    if (!user || !selectedSlotId || !selectedDate || !selectedRoom) {
      setErrorMsg("Please select a room, date and time slot.");
      return;
    }

    const slot = slots.find(s => s.id === selectedSlotId);
    if (!slot) return;

    const roomData = rooms.find(r => r.name === selectedRoom);
    if (!roomData) return;

    setErrorMsg("");

    // Prepare for confirmation
    setPendingBooking({
      roomName: selectedRoom,
      roomType: roomData.type,
      date: selectedDate,
      slotId: selectedSlotId,
      startTime: slot.start,
      endTime: slot.end,
      type: bookingType
    });
    setShowConfirmModal(true);
  };

  const confirmBookingSubmission = async () => {
    if (!user || !pendingBooking) return;
    
    setIsSubmitting(true);
    setShowConfirmModal(false);

    try {
      // 1. Constraint Check
      const bDate = new Date(`${pendingBooking.date}T${pendingBooking.startTime}`);
      const constraintCheck = validateTimeConstraints(user.role, bDate, pendingBooking.roomType || pendingBooking.type);
      if (!constraintCheck.valid) {
        throw new Error(constraintCheck.message);
      }

      // 2. Conflict Check
      const available = await checkRoomAvailability(pendingBooking.roomName, pendingBooking.date, pendingBooking.startTime, pendingBooking.endTime);
      if (!available) {
        throw new Error(`Room ${pendingBooking.roomName} is already booked for this time.`);
      }

      // 3. Save to DBT
      try {
        await addDoc(collection(db, 'bookings'), {
          roomId: pendingBooking.roomName,
          userId: user.uid,
          employeeId: user.employeeId,
          date: pendingBooking.date,
          startTime: pendingBooking.startTime,
          endTime: pendingBooking.endTime,
          type: pendingBooking.type,
          status: 'Pending',
          createdAt: serverTimestamp()
        });
      } catch (err: any) {
        handleFirestoreError(err, OperationType.CREATE, 'bookings');
      }

      alert("Booking Request Submitted Successfully!");
      setSelectedSlotId('');
      setSelectedDate('');
      setPendingBooking(null);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addRoom = async (e: FormEvent) => {
    e.preventDefault();
    if (!newRoomName || !newRoomNumber || !newRoomCapacity || user?.role !== 'Admin') return;
    
    setIsSubmitting(true);
    try {
      const roomId = newRoomName.toLowerCase().replace(/ /g, '-');
      await setDoc(doc(db, 'rooms', roomId), {
        name: newRoomName,
        roomNumber: newRoomNumber,
        type: newRoomType,
        capacity: parseInt(newRoomCapacity),
        createdAt: serverTimestamp()
      });
      setNewRoomName('');
      setNewRoomNumber('');
      setNewRoomCapacity('');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteRoom = async (roomId: string) => {
    if (user?.role !== 'Admin') return;
    try {
      await deleteDoc(doc(db, 'rooms', roomId));
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  if (!isAuthReady) return <div className="h-screen flex items-center justify-center bg-bg-canvas font-sans text-primary">Initializing Engine...</div>;

  return (
    <AnimatePresence mode="wait">
      {showIntro ? (
        <SystemIntro key="intro" />
      ) : (
        <div className="flex h-screen w-full overflow-hidden bg-bg-canvas font-sans" key="main-app">
      {/* Sidebar */}
      <nav className="w-60 bg-sidebar-bg text-sidebar-text flex flex-col py-6 shrink-0 shadow-xl">
        <div className="px-6 pb-8 text-xl font-bold tracking-wider flex items-center gap-2">
          STREAM 1 • ARCHITECT
        </div>
        <div className="flex flex-col flex-grow overflow-y-auto">
          <button onClick={() => setActiveTab('workbench')} className="w-full text-left">
            <NavItem label="System Workbench" active={activeTab === 'workbench'} />
          </button>
          {user?.role === 'Admin' && (
            <button onClick={() => setActiveTab('rooms')} className="w-full text-left">
              <NavItem label="Room Inventory" active={activeTab === 'rooms'} />
            </button>
          )}
          {(user?.role === 'Admin' || user?.role === 'Branch Manager') && (
            <button onClick={() => setActiveTab('reports')} className="w-full text-left">
              <NavItem label="System Reports" active={activeTab === 'reports'} />
            </button>
          )}
          {(user?.role === 'Admin' || user?.role === 'Branch Manager') && (
            <button onClick={() => setActiveTab('topology')} className="w-full text-left">
              <NavItem label="Roles & Hierarchy" active={activeTab === 'topology'} />
            </button>
          )}
          {user && (
            <div className="mt-4 px-4 py-2 mx-4 bg-white/10 rounded-lg">
              <div className="text-[10px] uppercase font-bold opacity-50 mb-1">Active Profile</div>
              <div className="text-[11px] font-bold truncate">{user.displayName || user.email || 'Architect'}</div>
              <div className="text-[10px] text-accent font-bold mt-1">ID: {user.employeeId}</div>
              {user.regNumber && (
                <div className="text-[9px] text-white/40 mt-0.5">REG NO: {user.regNumber}</div>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {(['Admin', 'Branch Manager', 'Employee', 'Secretary'] as UserRole[]).map(r => (
                  <button 
                    key={r}
                    onClick={() => switchRole(r)}
                    className={`px-2 py-0.5 rounded text-[9px] font-bold transition-colors ${user.role === r ? 'bg-accent text-white' : 'bg-white/10 hover:bg-white/20'}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="mt-auto px-6">
          {user ? (
            <button onClick={handleLogout} className="w-full py-2 bg-danger/20 hover:bg-danger/30 text-white rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all">
              <LogOut size={14} /> System Logout
            </button>
          ) : (
            <button onClick={() => setAuthMethod('google')} className="w-full py-2 bg-accent hover:bg-accent/80 text-white rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all">
              <LogIn size={14} /> Engineer Login
            </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow p-8 flex flex-col gap-6 overflow-y-auto">
        <header className="flex justify-between items-center bg-white p-6 rounded-xl border border-border-color shadow-sm mb-2">
          <div className="header-title">
            <h1 className="text-2xl font-semibold text-text-main leading-none">Architect Control Panel</h1>
            <p className="text-sm text-text-secondary mt-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
              Live Database Integration Active
            </p>
          </div>
          <div className="flex gap-4 items-center">
            <div className="text-right">
              <div className="text-[10px] font-bold text-text-secondary uppercase">Current Role</div>
              <div className="text-primary font-bold">{user?.role || 'Guest'}</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-primary border border-border-color">
              <User size={20} />
            </div>
          </div>
        </header>

        {!user ? (
          <div className="flex-grow flex flex-col items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 rounded-2xl shadow-xl border border-border-color w-full max-w-md"
            >
              <div className="text-center mb-8">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck size={32} className="text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Mission Portal</h2>
                <p className="text-text-secondary text-sm mt-1">Authenticate to access the architect control surface.</p>
              </div>

              {errorMsg && (
                <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-lg flex items-center gap-2">
                  <AlertTriangle size={14} className="shrink-0" />
                  {errorMsg}
                </div>
              )}

              <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-xl">
                <button 
                  onClick={() => setAuthMethod('google')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${authMethod === 'google' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:bg-white/50'}`}
                >
                  Google
                </button>
                <button 
                  onClick={() => setAuthMethod('custom')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${authMethod === 'custom' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:bg-white/50'}`}
                >
                  Credentials
                </button>
              </div>

              {authMethod === 'google' ? (
                <button 
                  onClick={handleGoogleLogin} 
                  className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg"
                >
                  <LogIn size={18} /> Continue with Google
                </button>
              ) : (
                <form onSubmit={handleCustomAuth} className="space-y-4">
                  <div className="flex gap-4 mb-4 border-b border-slate-100">
                    <button 
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className={`pb-2 text-sm font-bold transition-all ${authMode === 'login' ? 'text-primary border-b-2 border-primary' : 'text-slate-400'}`}
                    >
                      Login
                    </button>
                    <button 
                      type="button"
                      onClick={() => setAuthMode('signup')}
                      className={`pb-2 text-sm font-bold transition-all ${authMode === 'signup' ? 'text-primary border-b-2 border-primary' : 'text-slate-400'}`}
                    >
                      Sign Up
                    </button>
                  </div>

                  {authMode === 'signup' && (
                    <>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Username</label>
                        <input 
                          type="text"
                          required
                          value={authUsername}
                          onChange={(e) => setAuthUsername(e.target.value)}
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                          placeholder="johndoe"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Registration Number</label>
                        <input 
                          type="text"
                          required
                          value={authRegNumber}
                          onChange={(e) => setAuthRegNumber(e.target.value)}
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                          placeholder="20101234"
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase">Email Address</label>
                    <input 
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                      placeholder="name@aastmt.edu"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase">Password</label>
                    <input 
                      type="password"
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                      placeholder="••••••••"
                    />
                  </div>

                  <button 
                    disabled={isSubmitting}
                    className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg flex items-center justify-center gap-2 mt-4"
                  >
                    {isSubmitting ? 'Authenticating...' : authMode === 'signup' ? 'Create Account' : 'Portal Login'}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        ) : activeTab === 'rooms' ? (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-6"
          >
            <div className="bg-white p-6 rounded-xl border border-border-color shadow-sm">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Database size={24} className="text-primary" /> Management: Room Inventory
                  </h2>
                  <p className="text-sm text-slate-500">Node registration and resource planning.</p>
                </div>
                
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {['all', 'Lecture', 'Multi-Purpose'].map(type => (
                    <button 
                      key={type}
                      onClick={() => setInventoryTypeFilter(type)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${inventoryTypeFilter === type ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      {type === 'all' ? 'ALL UNITS' : type.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              
              <form onSubmit={addRoom} className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-6 rounded-xl border border-slate-100 mb-8 items-end">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Room Name</label>
                  <input 
                    type="text"
                    required
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="e.g. Lab 204"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Number</label>
                  <input 
                    type="text"
                    required
                    value={newRoomNumber}
                    onChange={(e) => setNewRoomNumber(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="e.g. 101"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Capacity</label>
                  <input 
                    type="number"
                    required
                    value={newRoomCapacity}
                    onChange={(e) => setNewRoomCapacity(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="e.g. 50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Classification</label>
                  <select 
                    value={newRoomType}
                    onChange={(e) => setNewRoomType(e.target.value as any)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm h-[42px] focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer"
                  >
                    <option value="Lecture">Lecture Hall (Standard)</option>
                    <option value="Multi-Purpose">Multi-Purpose (Flexible)</option>
                  </select>
                </div>
                <button 
                  disabled={isSubmitting}
                  className="md:col-span-4 bg-primary text-white py-2.5 rounded-lg font-bold text-sm hover:bg-opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <PlusCircle size={16} /> Register Facility Node
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rooms
                  .filter(r => inventoryTypeFilter === 'all' || r.type === inventoryTypeFilter)
                  .map(room => (
                  <div key={room.id} className="group p-4 bg-white border border-border-color rounded-xl hover:border-primary/30 transition-all shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-bold text-slate-800">{room.name} <span className="text-slate-400 font-normal">#{room.roomNumber}</span></h4>
                        <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${room.type === 'Multi-Purpose' ? 'bg-accent/10 text-accent' : 'bg-primary/10 text-primary'}`}>
                          {room.type}
                        </span>
                      </div>
                      <button 
                        onClick={() => deleteRoom(room.id)}
                        className="p-2 text-slate-300 hover:text-danger hover:bg-danger/5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 pt-3 border-t border-slate-50">
                      <Users size={12} className="text-slate-400" />
                      <span className="text-[11px] font-bold text-slate-600 tracking-tight">System Max Capacity: {room.capacity || 'N/A'} Persons</span>
                    </div>
                  </div>
                ))}
                {rooms.filter(r => inventoryTypeFilter === 'all' || r.type === inventoryTypeFilter).length === 0 && (
                  <div className="col-span-full py-12 text-center text-slate-400 font-medium bg-slate-50 rounded-xl border-2 border-dashed border-slate-100 italic">
                    No nodes matching the current filter found.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : activeTab === 'reports' ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6"
          >
            <div className="bg-white p-6 rounded-xl border border-border-color shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <BarChart3 size={24} className="text-primary" /> Intelligence: Full System Report
                  </h2>
                  <p className="text-sm text-slate-500">Occupancy metrics and utilization trends.</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Report Period:</span>
                    <select 
                      value={reportPeriod}
                      onChange={(e) => setReportPeriod(e.target.value as any)}
                      className="bg-slate-100 px-4 py-1.5 rounded-lg text-xs font-bold text-primary focus:outline-none border-none cursor-pointer"
                    >
                      <option value="daily">DAILY SNAPSHOT</option>
                      <option value="weekly">WEEKLY OVERVIEW</option>
                    </select>
                  </div>
                  <button 
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-primary text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-primary/90 transition-all shadow-sm no-print"
                  >
                    <FileText size={14} /> EXPORT PDF
                  </button>
                </div>
              </div>

              {(() => {
                // Report Data Aggregation
                const now = new Date();
                const filteredBookings = bookings.filter(b => {
                  const bDate = new Date(b.date);
                  if (reportPeriod === 'daily') {
                    return bDate.toDateString() === now.toDateString();
                  } else {
                    const weekAgo = new Date();
                    weekAgo.setDate(now.getDate() - 7);
                    return bDate >= weekAgo;
                  }
                });

                const totalB = filteredBookings.length;
                const approvedB = filteredBookings.filter(b => b.status === 'Approved').length;
                const pendingB = filteredBookings.filter(b => b.status === 'Pending' || b.status === 'AdminApproved').length;
                
                // Room statistics
                const roomUsage: Record<string, number> = {};
                filteredBookings.forEach(b => {
                  roomUsage[b.roomId] = (roomUsage[b.roomId] || 0) + 1;
                });
                const topRoom = Object.entries(roomUsage).sort((a,b) => b[1] - a[1])[0] || ['None', 0];

                // Peak Hour/Day Detection
                const peakData = reportPeriod === 'daily' 
                  ? filteredBookings.reduce((acc: Record<string, number>, b) => {
                      const hour = b.startTime.split(':')[0];
                      acc[hour] = (acc[hour] || 0) + 1;
                      return acc;
                    }, {})
                  : filteredBookings.reduce((acc: Record<string, number>, b) => {
                      const day = new Date(b.date).toLocaleDateString('en-US', { weekday: 'long' });
                      acc[day] = (acc[day] || 0) + 1;
                      return acc;
                    }, {});
                const peakPoint = Object.entries(peakData).sort((a,b) => (b[1] as number) - (a[1] as number))[0] || ['N/A', 0];

                // Chart Data
                const chartData = reportPeriod === 'daily' 
                  ? filteredBookings.reduce((acc: any[], b) => {
                      const hour = b.startTime.split(':')[0];
                      const existing = acc.find(item => item.name === hour);
                      if (existing) existing.value++;
                      else acc.push({ name: hour, value: 1 });
                      return acc.sort((a,b) => a.name.localeCompare(b.name));
                    }, [])
                  : filteredBookings.reduce((acc: any[], b) => {
                      const day = new Date(b.date).toLocaleDateString('en-US', { weekday: 'short' });
                      const existing = acc.find(item => item.name === day);
                      if (existing) existing.value++;
                      else acc.push({ name: day, value: 1 });
                      return acc;
                    }, []);

                return (
                  <div className="space-y-8">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Total Requests</div>
                        <div className="text-2xl font-bold text-primary">{totalB}</div>
                        <div className="text-[10px] text-slate-400 mt-1">Lifecycle count</div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Resolution Rate</div>
                        <div className="text-2xl font-bold text-success">
                          {totalB > 0 ? ((approvedB / totalB) * 100).toFixed(0) : 0}%
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1">Conversion to clear</div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Active Pipeline</div>
                        <div className="text-2xl font-bold text-warning">{pendingB}</div>
                        <div className="text-[10px] text-slate-400 mt-1">Pending validation</div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Peak Intensity</div>
                        <div className="text-2xl font-bold text-slate-800 truncate">{peakPoint[0]}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{peakPoint[1]} peak load units</div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Hot Unit</div>
                        <div className="text-2xl font-bold text-slate-800 truncate">{topRoom[0]}</div>
                        <div className="text-[10px] text-slate-400 mt-1">Highest engagement</div>
                      </div>
                    </div>

                    {/* Chart Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-2 bg-slate-50/50 p-6 rounded-xl border border-slate-100 min-h-[350px]">
                        <h3 className="text-xs font-bold text-slate-500 uppercase mb-6 flex items-center gap-2">
                          <TrendingUp size={14} className="text-primary" /> Volume Distribution
                        </h3>
                        <div className="h-[280px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                              <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                              <YAxis fontSize={10} axisLine={false} tickLine={false} />
                              <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                cursor={{ fill: '#F1F5F9' }}
                              />
                              <Bar dataKey="value" fill="#4F46E5" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="bg-slate-50/50 p-6 rounded-xl border border-slate-100 flex flex-col items-center justify-center min-h-[350px]">
                        <h3 className="text-xs font-bold text-slate-500 uppercase mb-6 self-start flex items-center gap-2 w-full">
                          <Zap size={14} className="text-primary" /> Request Diversity
                        </h3>
                        {(() => {
                          const typeData = filteredBookings.reduce((acc: any[], b) => {
                            const existing = acc.find(i => i.name === b.type);
                            if (existing) existing.value++;
                            else acc.push({ name: b.type, value: 1 });
                            return acc;
                          }, []);
                          const COLORS = ['#4F46E5', '#10B981', '#F59E0B'];

                          return (
                            <div className="w-full flex flex-col items-center">
                              <div className="h-[200px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                  <RePieChart>
                                    <Pie
                                      data={typeData}
                                      cx="50%"
                                      cy="50%"
                                      innerRadius={60}
                                      outerRadius={80}
                                      paddingAngle={5}
                                      dataKey="value"
                                    >
                                      {typeData.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                      ))}
                                    </Pie>
                                    <Tooltip />
                                  </RePieChart>
                                </ResponsiveContainer>
                              </div>
                              <div className="flex gap-4 mt-4 flex-wrap justify-center">
                                {typeData.map((d: any, i: number) => (
                                  <div key={d.name} className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                                    <span className="text-[10px] font-bold text-slate-600 uppercase">{d.name} ({d.value})</span>
                                  </div>
                                ))}
                                {typeData.length === 0 && <span className="text-[10px] text-slate-400 italic">No diversity data</span>}
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                    <div className="bg-slate-50/50 p-6 rounded-xl border border-slate-100 overflow-y-auto max-h-[400px]">
                        <h3 className="text-xs font-bold text-slate-500 uppercase mb-6 flex items-center gap-2">
                          <Award size={14} className="text-primary" /> Unit Engagement
                        </h3>
                        <div className="space-y-4">
                          {Object.entries(roomUsage).sort((a,b) => b[1] - a[1]).map(([name, count]) => (
                            <div key={name} className="flex items-center justify-between group">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center text-[10px] font-bold text-primary group-hover:border-primary transition-colors">
                                  {name.slice(0, 2)}
                                </div>
                                <div>
                                  <div className="text-[11px] font-bold text-slate-700">{name}</div>
                                  <div className="text-[10px] text-slate-400">Activity index: {((count/totalB)*100).toFixed(0)}%</div>
                                </div>
                              </div>
                              <div className="text-xs font-bold text-slate-800">{count}</div>
                            </div>
                          ))}
                          {Object.keys(roomUsage).length === 0 && (
                            <div className="text-center py-8 text-slate-400 text-xs italic">No activity detected for period</div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Detailed Log Table */}
                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase mb-4 flex items-center gap-2">
                        <FileText size={14} className="text-primary" /> Audit Log: Period Details
                      </h3>
                      <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                        <table className="w-full text-left bg-white text-xs">
                          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-bottom border-slate-100">
                            <tr>
                              <th className="px-6 py-3">Unit / ID</th>
                              <th className="px-6 py-3">Timestamp</th>
                              <th className="px-6 py-3">Status</th>
                              <th className="px-6 py-3">Operator</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredBookings.map(b => (
                              <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4">
                                  <div className="font-bold text-slate-800">{b.roomId}</div>
                                  <div className="text-[10px] text-slate-400">TYPE: {b.type}</div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="text-slate-600">{b.date}</div>
                                  <div className="text-[10px] text-slate-400">{b.startTime} - {b.endTime}</div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                    b.status === 'Approved' ? 'bg-success/10 text-success' : 
                                    b.status === 'Rejected' ? 'bg-danger/10 text-danger' : 
                                    'bg-warning/10 text-warning'
                                  }`}>
                                    {b.status.toUpperCase()}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-slate-500">
                                  ID: {b.employeeId || 'System'}
                                </td>
                              </tr>
                            ))}
                            {filteredBookings.length === 0 && (
                              <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">No records found for current period selection</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </motion.div>
        ) : activeTab === 'topology' ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col gap-6"
          >
            <TopologyDiagram />
          </motion.div>
        ) : (
          <div className="flex flex-col gap-6">
            
            {/* Efficiency Metrics Bar */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-border-color rounded-xl p-4 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Inventory</span>
                  <div className="bg-primary/10 p-1.5 rounded-lg text-primary"><Database size={14} /></div>
                </div>
                <div className="text-2xl font-bold text-slate-800">{rooms.length}</div>
                <div className="text-[10px] text-slate-500 mt-1">Total registered rooms</div>
              </div>
              <div className="bg-white border border-border-color rounded-xl p-4 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Submitted / Waiting</span>
                  <div className="bg-warning/10 p-1.5 rounded-lg text-warning"><Clock size={14} /></div>
                </div>
                <div className="text-2xl font-bold text-slate-800">
                  {bookings.filter(b => b.status === 'Pending' || b.status === 'AdminApproved').length}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Awaiting system validation</div>
              </div>
              <div className="bg-white border border-border-color rounded-xl p-4 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Approval Rate</span>
                  <div className="bg-success/10 p-1.5 rounded-lg text-success"><CheckCircle2 size={14} /></div>
                </div>
                <div className="text-2xl font-bold text-slate-800">
                  {bookings.length > 0 ? Math.round((bookings.filter(b => b.status === 'Approved').length / bookings.length) * 100) : 0}%
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Successful stream processing</div>
              </div>
              <div className="bg-white border border-border-color rounded-xl p-4 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Health</span>
                  <div className="bg-indigo-50 p-1.5 rounded-lg text-primary"><Zap size={14} /></div>
                </div>
                <div className="text-2xl font-bold text-slate-800">99.8%</div>
                <div className="text-[10px] text-slate-500 mt-1">Uptime benchmark</div>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_1fr] gap-6">
            
            {/* Left: Test Cases & Booking Form */}
            <div className="flex flex-col gap-6">
              
              {/* Live Room Status (DBT) */}
              <div className="bg-card-bg border border-border-color rounded-xl p-6 shadow-sm overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <span className="font-semibold text-[14px] text-primary uppercase tracking-wider block">Live Room Status (DBT)</span>
                    <span className="text-[10px] text-slate-400 font-medium tracking-tight">Real-time occupancy tracking across AASTMT nodes.</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Live Stream</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {rooms.map(room => {
                    // Check if room is currently occupied
                    const now = new Date();
                    const hours = now.getHours().toString().padStart(2, '0');
                    const minutes = now.getMinutes().toString().padStart(2, '0');
                    const currentTimeStr = `${hours}:${minutes}`;
                    const todayStr = now.toISOString().split('T')[0];

                    const isOccupied = bookings.some(b => 
                      b.roomId === room.name && 
                      b.date === todayStr && 
                      b.status === 'Approved' &&
                      currentTimeStr >= b.startTime && 
                      currentTimeStr <= b.endTime
                    );

                    return (
                      <div 
                        key={room.id} 
                        className={`p-4 rounded-xl border transition-all cursor-pointer group ${
                          isOccupied 
                            ? 'bg-rose-50/50 border-rose-100 hover:border-rose-300' 
                            : 'bg-emerald-50/50 border-emerald-100 hover:border-emerald-300'
                        }`}
                        onClick={() => setSelectedRoom(room.name)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex flex-col">
                            <span className="text-[13px] font-bold text-slate-800">{room.name}</span>
                            <span className="text-[10px] font-mono text-slate-400">#{room.roomNumber}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{room.type}</span>
                          </div>
                          <div className={`px-1.5 py-0.5 rounded text-[8px] font-bold tracking-widest ${
                            isOccupied ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
                          }`}>
                            {isOccupied ? 'OCCUPIED' : 'AVAILABLE'}
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 mt-4">
                          <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                            <div className={`h-full ${isOccupied ? 'w-full bg-rose-400' : 'w-0'}`}></div>
                          </div>
                          <button 
                            className={`text-[9px] font-bold uppercase tracking-wider py-1.5 rounded transition-all flex items-center justify-center gap-1 ${
                              selectedRoom === room.name 
                                ? 'bg-primary text-white' 
                                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            {selectedRoom === room.name ? (
                              <><Check size={10} /> Selected</>
                            ) : (
                              <><Sparkles size={10} /> Inspect & Book</>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {rooms.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-400 text-[11px] bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      Syncing room inventory...
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-card-bg border border-border-color rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <span className="font-semibold text-[14px] text-primary uppercase tracking-wider flex items-center gap-2">
                    <Zap size={16} /> Test Case: Real-time Booking
                  </span>
                  <span className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded">Constraint Enforced</span>
                </div>
                
                <form onSubmit={handleBooking} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-text-secondary uppercase">Select Room</label>
                    <select 
                      value={selectedRoom} 
                      onChange={(e) => setSelectedRoom(e.target.value)}
                      className="w-full p-2 border border-border-color rounded-lg text-sm bg-white"
                      disabled={rooms.length === 0}
                    >
                      <option value="">Select a room...</option>
                      {rooms.map(r => (
                        <option key={r.id} value={r.name}>
                          {r.name} (#{r.roomNumber || 'N/A'}) - {r.type} [CAP: {r.capacity || '??'}]
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-text-secondary uppercase">Booking Type</label>
                    <select 
                      value={bookingType} 
                      onChange={(e) => setBookingType(e.target.value as any)}
                      className="w-full p-2 border border-border-color rounded-lg text-sm bg-white"
                    >
                      <option value="Exceptional">Lecture (Exceptional)</option>
                      <option value="Multi-Purpose">Multi-Purpose Room</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-text-secondary uppercase">Date</label>
                    <input 
                      type="date" 
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full p-2 border border-border-color rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-text-secondary uppercase">Time Slot</label>
                    <select 
                      value={selectedSlotId}
                      onChange={(e) => setSelectedSlotId(e.target.value)}
                      className="w-full p-2 border border-border-color rounded-lg text-sm bg-white"
                    >
                      <option value="">Choose a slot...</option>
                      {slots.map(s => (
                        <option key={s.id} value={s.id}>{s.start} - {s.end}</option>
                      ))}
                    </select>
                  </div>

                  {errorMsg && (
                    <div className="col-span-full p-3 bg-red-50 border border-red-100 text-red-700 text-[11px] rounded-lg">
                      <strong>Logic Rejection:</strong> {errorMsg}
                    </div>
                  )}

                  <button 
                    disabled={isSubmitting}
                    className="col-span-full mt-2 py-3 bg-primary text-white rounded-xl font-bold hover:bg-opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? 'Processing Rules...' : 'Submit Booking Request'}
                  </button>
                </form>
              </div>

              <div className="bg-card-bg border border-border-color rounded-xl p-6 shadow-sm overflow-hidden min-h-[400px]">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-semibold text-[14px] text-primary uppercase tracking-wider">Live Booking Stream (DBT)</span>
                  <div className="flex gap-2">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[10px] font-bold">REAL-TIME</span>
                  </div>
                </div>
                               <div className="space-y-3">
                  {/* Technical Table Header */}
                  <div className="grid grid-cols-[1fr_120px_100px_80px] px-4 py-2 bg-slate-50 border-y border-border-color text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <span>Target Room / Schedule</span>
                    <span>Identity</span>
                    <span>Status</span>
                    <span className="text-right">Action</span>
                  </div>

                  <AnimatePresence initial={false}>
                    {bookings
                      .filter(b => {
                        // Admin sees EVERYTHING
                        if (user.role === 'Admin') return true;
                        // Branch Manager logic: Only see Multi-Purpose (Branch manager purview)
                        if (user.role === 'Branch Manager') return b.type === 'Multi-Purpose';
                        // Secretary/Employee logic: Only see their own (Blind Booking protocol)
                        if (user.role === 'Secretary' || user.role === 'Employee') return b.userId === user.uid;
                        return true;
                      })
                      .sort((a, b) => {
                        // Prioritize WAITING for Admin/Branch Managers
                        if (user.role === 'Admin' || user.role === 'Branch Manager') {
                          if (a.status === 'Pending' && b.status !== 'Pending') return -1;
                          if (a.status !== 'Pending' && b.status === 'Pending') return 1;
                        }
                        return new Date(b.date).getTime() - new Date(a.date).getTime();
                      })
                      .map((b) => (
                        <motion.div 
                        key={b.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="grid grid-cols-[1fr_120px_100px_80px] p-4 items-center border-b border-border-color hover:bg-slate-50/50 group transition-colors"
                      >
                        <div className="flex flex-col gap-0.5">
                          <div className="text-[13px] font-bold text-slate-800 flex items-center gap-2">
                            {b.roomId}
                            <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-[8px] text-slate-500 font-mono">{b.type}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1.5">
                            <Clock size={10} /> {b.date} @ {b.startTime}-{b.endTime}
                          </div>
                          {b.rejectionReason && (
                            <div className="mt-2 p-2 bg-red-50/50 border-l-2 border-red-200 text-[10px] text-red-800">
                              <strong>REJECTED:</strong> {b.rejectionReason}
                              {b.suggestedAlternatives?.alternativeTime && (
                                <div className="mt-1 font-bold text-primary">💡 Suggestion: {b.suggestedAlternatives.alternativeTime}</div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="text-[11px] font-mono text-slate-500">{b.employeeId}</div>

                        <div>
                          <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold tracking-widest ${
                            b.status === 'Approved' ? 'bg-success/10 text-success' : 
                            b.status === 'Rejected' ? 'bg-danger/10 text-danger' : 
                            b.status === 'AdminApproved' ? 'bg-indigo-50 text-primary' :
                            'bg-warning/10 text-warning'
                          }`}>
                            {b.status === 'Pending' ? 'WAITING: ADMIN' : (b.status === 'AdminApproved' ? 'WAITING: MANAGER' : b.status.toUpperCase())}
                          </span>
                        </div>
                        
                        <div className="flex justify-end gap-1 opacity-100 xl:opacity-0 group-hover:opacity-100 transition-opacity">
                          {/* Admin: Can approve Pending to AdminApproved, or Reject */}
                          {user.role === 'Admin' && b.status === 'Pending' && (
                            <>
                              <button 
                                onClick={() => handleUpdateStatus(b.id, 'Approved')}
                                className="p-1 text-success hover:bg-success/10 rounded"
                                title="Admin Acceptance"
                              >
                                <CheckCircle2 size={16} />
                              </button>
                              <button 
                                onClick={() => handleUpdateStatus(b.id, 'Rejected')}
                                className="p-1 text-danger hover:bg-danger/10 rounded"
                                title="Reject"
                              >
                                <X size={16} />
                              </button>
                            </>
                          )}

                          {/* Branch Manager: Can approve AdminApproved to Approved, or Reject */}
                          {user.role === 'Branch Manager' && b.status === 'AdminApproved' && (
                            <>
                              <button 
                                onClick={() => handleUpdateStatus(b.id, 'Approved')}
                                className="p-1 text-success hover:bg-success/10 rounded"
                                title="Manager Final Acceptance"
                              >
                                <CheckCircle2 size={16} />
                              </button>
                              <button 
                                onClick={() => handleUpdateStatus(b.id, 'Rejected')}
                                className="p-1 text-danger hover:bg-danger/10 rounded"
                                title="Reject"
                              >
                                <X size={16} />
                              </button>
                            </>
                          )}

                          {/* Branch Managers & Admins can delete bookings if needed (Admin usually) */}
                          {user.role === 'Admin' && (
                            <button 
                              onClick={() => deleteBooking(b.id)}
                              className="p-1 text-slate-300 hover:text-danger rounded"
                              title="Delete Trace"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                    {bookings.length === 0 && (
                      <div className="text-center py-20 text-slate-400 text-sm">
                        No bookings found in DBT stream.
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Past Booking History Section */}
              <div className="bg-card-bg border border-border-color rounded-xl p-6 shadow-sm overflow-hidden">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                  <div>
                    <span className="font-semibold text-[14px] text-primary uppercase tracking-wider block">Past Booking History</span>
                    <span className="text-[10px] text-slate-400 font-medium">Archived & Filtered Trace</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 items-center">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Status</label>
                      <select 
                        value={historyStatusFilter}
                        onChange={(e) => { setHistoryStatusFilter(e.target.value); setHistoryPage(1); }}
                        className="p-1 px-2 bg-slate-50 border border-slate-200 rounded text-[10px] font-bold"
                      >
                        <option value="all">ALL STATUS</option>
                        <option value="Pending">PENDING</option>
                        <option value="Approved">APPROVED</option>
                        <option value="Rejected">REJECTED</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Start Date</label>
                      <input 
                        type="date"
                        value={historyStartDate}
                        onChange={(e) => { setHistoryStartDate(e.target.value); setHistoryPage(1); }}
                        className="p-1 px-2 bg-slate-50 border border-slate-200 rounded text-[10px] font-bold"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">End Date</label>
                      <input 
                        type="date"
                        value={historyEndDate}
                        onChange={(e) => { setHistoryEndDate(e.target.value); setHistoryPage(1); }}
                        className="p-1 px-2 bg-slate-50 border border-slate-200 rounded text-[10px] font-bold"
                      />
                    </div>
                    <button 
                      onClick={() => { setHistoryStatusFilter('all'); setHistoryStartDate(''); setHistoryEndDate(''); setHistoryPage(1); }}
                      className="mt-4 p-1 px-2 text-[10px] font-bold text-danger hover:bg-danger/5 rounded"
                    >
                      CLEAR
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-[1fr_100px_100px] px-4 py-2 bg-slate-50 border-y border-border-color text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <span>Target Room / Schedule</span>
                    <span>Identity</span>
                    <span className="text-right">Status</span>
                  </div>

                  {(() => {
                    const filtered = bookings.filter(b => {
                      if (user?.role === 'Branch Manager') {
                        if (b.type !== 'Multi-Purpose') return false;
                      } else if (user?.role === 'Secretary' || user?.role === 'Employee') {
                        if (b.userId !== user.uid) return false;
                      }
                      if (historyStatusFilter !== 'all' && b.status !== historyStatusFilter) return false;
                      if (historyStartDate && b.date < historyStartDate) return false;
                      if (historyEndDate && b.date > historyEndDate) return false;
                      return true;
                    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

                    const total = filtered.length;
                    const totalP = Math.ceil(total / itemsPerPage);
                    const currentItems = filtered.slice((historyPage - 1) * itemsPerPage, historyPage * itemsPerPage);

                    return (
                      <>
                        {currentItems.map(b => (
                          <div key={b.id} className="grid grid-cols-[1fr_100px_100px] p-4 items-center border-b border-border-color hover:bg-slate-50/20 transition-colors">
                            <div className="flex flex-col">
                              <span className="text-[12px] font-bold text-slate-700">{b.roomId}</span>
                              <span className="text-[10px] text-slate-400">{b.date} • {b.startTime}-{b.endTime}</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-500">{b.employeeId}</span>
                            <div className="text-right">
                              <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-bold ${
                                b.status === 'Approved' ? 'bg-success/10 text-success' : 
                                b.status === 'Rejected' ? 'bg-danger/10 text-danger' : 
                                'bg-warning/10 text-warning'
                              }`}>
                                {b.status.toUpperCase()}
                              </span>
                            </div>
                          </div>
                        ))}

                        {total === 0 && (
                          <div className="text-center py-10 text-slate-400 text-[11px] italic">
                            No matching historical traces found.
                          </div>
                        )}

                        {totalP > 1 && (
                          <div className="mt-6 flex justify-between items-center px-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Page {historyPage} of {totalP}</span>
                            <div className="flex gap-2">
                              <button 
                                disabled={historyPage === 1}
                                onClick={() => setHistoryPage(p => Math.max(1, p - 1))}
                                className="p-1 px-3 border border-slate-200 rounded text-[10px] font-bold hover:bg-slate-50 disabled:opacity-30"
                              >
                                PREV
                              </button>
                              <button 
                                disabled={historyPage === totalP}
                                onClick={() => setHistoryPage(p => Math.min(totalP, p + 1))}
                                className="p-1 px-3 border border-slate-200 rounded text-[10px] font-bold hover:bg-slate-50 disabled:opacity-30"
                              >
                                NEXT
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Right Column: Status & Slots */}
            <div className="flex flex-col gap-6">
              <div className="bg-card-bg border border-border-color rounded-xl p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <PlayCircle size={16} className="text-primary" />
                  <span className="font-semibold text-[13px] text-primary uppercase tracking-wider">Constraint Test Bench</span>
                </div>
                <div className="space-y-3">
                  {[
                    { id: 't1', name: "Secretary Rule (48h Check)", role: 'Secretary', type: 'Multi-Purpose', timeOffsetHours: 24 },
                    { id: 't2', name: "Employee Rule (24h Check)", role: 'Employee', type: 'Exceptional', timeOffsetHours: 12 },
                    { id: 't3', name: "Standard Operation (Pass)", role: 'Employee', type: 'Exceptional', timeOffsetHours: 72 }
                  ].map(test => (
                    <div key={test.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[11px] font-bold text-slate-700">{test.name}</span>
                        <button 
                          onClick={() => runTestScenario(test)}
                          className="bg-primary/10 text-primary hover:bg-primary/20 p-1 px-2 rounded text-[9px] font-bold flex items-center gap-1"
                        >
                          <Zap size={10} /> Run Validation
                        </button>
                      </div>
                      <div className="text-[10px] font-mono whitespace-pre-wrap break-words leading-relaxed text-slate-500">
                        {testResults[test.id] ? (
                          <div className={`p-1.5 rounded ${testResults[test.id].startsWith('BLOCK') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {testResults[test.id]}
                          </div>
                        ) : 'Ready for verification...'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-card-bg border border-border-color rounded-xl p-5 shadow-sm">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-[13px] text-primary uppercase tracking-wider">Dynamic Slot Manager</span>
                  <button 
                    onClick={toggleRamadanMode}
                    disabled={user.role !== 'Admin'}
                    className={`w-8 h-4 rounded-full relative transition-colors ${ramadanMode ? 'bg-accent' : 'bg-slate-300'}`}
                  >
                    <motion.div 
                      animate={{ x: ramadanMode ? 16 : 0 }}
                      className="absolute left-0.5 top-0.5 w-3 h-3 bg-white rounded-full shadow-sm"
                    />
                  </button>
                </div>
                <p className="text-[11px] text-text-secondary mb-3">
                  Current Configuration: <span className={ramadanMode ? "text-accent font-bold" : "text-primary font-bold"}>
                    {ramadanMode ? "Ramadan Schedule Active" : "Standard Schedule"}
                  </span>
                </p>
                <div className="flex flex-col gap-2">
                  {slots.map(slot => (
                    <SlotItem key={slot.id} name={`Slot ${slot.id}`} time={`${slot.start} - ${slot.end}`} active={ramadanMode} />
                  ))}
                  {slots.length === 0 && <p className="text-[10px] text-slate-400 italic">No slots defined. Seed engine data.</p>}
                </div>
              </div>

              {user.role === 'Admin' && (
                <button 
                  onClick={seedDatabase}
                  disabled={isSubmitting}
                  className="w-full py-4 border-2 border-dashed border-primary/30 text-primary font-bold rounded-xl hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  <Sparkles size={16} /> Seed Default Engine Data
                </button>
              )}

              <div className="bg-white border border-border-color rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-indigo-50 p-3 rounded-lg text-primary">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">RBAC Enforcement</h3>
                    <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Active Policy: {user.role}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <PolicyMetric label="Validation Latency" value="12ms" />
                  <PolicyMetric label="Conflict Checks" value="Active" success />
                  <PolicyMetric label="Secret Notice Required" value="48 Hours" warning />
                  <PolicyMetric label="Employee Notice Required" value="24 Hours" warning />
                </div>

                <div className="mt-8 pt-6 border-t border-border-color">
                  <div className="text-[11px] font-bold text-slate-700 mb-4 uppercase tracking-widest">Architect Recommendations</div>
                  <div className="space-y-3">
                    <RecBox text="Simulate Secretary role to test 48h restriction on Multi-Purpose rooms." />
                    <RecBox text="Attempt overlapping a confirmed booking to verify conflict prevention logic." />
                  </div>
                </div>
              </div>

              <div className="bg-sidebar-bg/5 border border-primary/20 rounded-xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[12px] font-bold text-primary uppercase flex items-center gap-2">
                    <Database size={14} /> System Logs
                  </span>
                </div>
                <div className="font-mono text-[10px] space-y-1 text-slate-600">
                  <p>[{new Date().toLocaleTimeString()}] AUTH_SYNC: Success for {user.uid.slice(0, 8)}</p>
                  <p>[{new Date().toLocaleTimeString()}] DBT_CONNECT: Firestore Instance Ready</p>
                  <p>[{new Date().toLocaleTimeString()}] LOGIC_ENG: Ruleset v1.0.2 Applied</p>
                  <p>[{new Date().toLocaleTimeString()}] SNAPSHOT: Received {bookings.length} payload(s)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </main>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && pendingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConfirmModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 overflow-hidden"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <CheckCircle2 size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Review Booking</h3>
              </div>

              <div className="space-y-4 mb-8">
                <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Target Room</span>
                    <span className="text-sm font-bold text-slate-800">{pendingBooking.roomName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Request Date</span>
                    <span className="text-sm font-bold text-slate-800">{pendingBooking.date}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Time Schedule</span>
                    <span className="text-sm font-bold text-slate-800 text-right">
                      {pendingBooking.startTime} - {pendingBooking.endTime}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Booking Type</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary uppercase">
                      {pendingBooking.type}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed text-center px-4">
                  By confirming, your request will be sent to the **AASTMT DBT Stream** for review and RBAC validation.
                </p>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmBookingSubmission}
                  className="flex-1 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-opacity-90 shadow-lg shadow-primary/20 transition-all"
                >
                  Confirm Request
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
        </div>
      )}
    </AnimatePresence>
  );
}

function NavItem({ label, active = false }: { label: string; active?: boolean }) {
  const Icon = label.includes('Workbench') ? Layout : 
               label.includes('Inventory') ? Database : 
               label.includes('Reports') ? BarChart3 : 
               label.includes('Hierarchy') ? Users : Layout;
               
  return (
    <div className={`px-6 py-3 flex items-center gap-3 text-[13px] cursor-pointer transition-all border-l-4 ${active ? 'bg-white/10 opacity-100 border-accent font-bold' : 'opacity-60 border-transparent hover:bg-white/5 hover:opacity-100'}`}>
      <Icon size={16} className={active ? 'text-accent' : 'text-slate-400'} />
      {label}
    </div>
  );
}

function PolicyMetric({ label, value, success, warning }: { label: string; value: string; success?: boolean; warning?: boolean }) {
  return (
    <div className="flex justify-between items-center bg-slate-50/50 p-2 rounded-lg">
      <span className="text-[12px] text-slate-600 font-semibold">{label}</span>
      <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${success ? 'bg-success/10 text-success' : warning ? 'bg-warning/10 text-warning' : 'text-primary'}`}>
        {value}
      </span>
    </div>
  );
}

function RecBox({ text }: { text: string }) {
  return (
    <div className="text-[11px] leading-relaxed flex gap-3 text-slate-600 bg-slate-50 p-3 rounded-lg border-l-2 border-accent">
      <span className="shrink-0">💡</span> {text}
    </div>
  );
}

function SlotItem({ name, time, active }: { name: string; time: string; active?: boolean; [key: string]: any }) {
  return (
    <div className={`${active ? 'bg-accent/10 border-accent/20 border text-accent' : 'bg-bg-canvas text-text-main'} p-2.5 rounded flex justify-between items-center text-[12px] transition-colors`}>
      <span className="font-medium">{name}</span>
      <span className="text-[10px] font-mono opacity-80">{time}</span>
    </div>
  );
}

function SystemIntro() {
  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1 } }}
      className="fixed inset-0 z-[9999] bg-[#1a237e] flex items-center justify-center overflow-hidden font-sans"
    >
      {/* Decorative Background Elements */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 90, 180, 270, 360],
          opacity: [0.1, 0.2, 0.1]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute w-[800px] h-[800px] border border-white/5 rounded-full"
      />
      
      <div className="relative z-10 flex flex-col items-center p-4">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ 
            type: "spring", 
            stiffness: 100, 
            damping: 20,
            duration: 1.5 
          }}
          className="w-24 h-24 bg-white/10 rounded-3xl flex items-center justify-center backdrop-blur-md border border-white/20 mb-8"
        >
          <Building2 size={48} className="text-accent" />
          <motion.div 
            animate={{ 
              scale: [1, 1.5, 1],
              opacity: [0, 1, 0]
            }}
            transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
            className="absolute -inset-4 bg-accent/20 rounded-full blur-xl"
          />
        </motion.div>

        <div className="flex flex-col items-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1 }}
            className="text-3xl md:text-5xl font-extrabold text-white tracking-[0.2em] mb-2 text-center"
          >
            AASTMT
          </motion.h1>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ delay: 2, duration: 1.5 }}
            className="h-[2px] bg-accent/50 mb-4"
          />
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3, duration: 1 }}
            className="text-white/60 text-[10px] md:text-sm font-medium uppercase tracking-[0.3em] text-center"
          >
            Room Management System
          </motion.p>
        </div>

        <div className="mt-16 w-64 max-w-full">
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ 
                duration: 8, 
                ease: "easeInOut",
                delay: 2
              }}
              className="h-full w-full bg-accent shadow-[0_0_15px_rgba(0,188,212,0.5)]"
            />
          </div>
          <div className="flex justify-between mt-2 px-1">
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: 4, delay: 2.2 }}
              className="text-[10px] text-accent/70 font-bold uppercase tracking-widest"
            >
              Initializing Modules
            </motion.span>
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 9.5 }}
              className="text-[10px] text-success/70 font-bold uppercase tracking-widest"
            >
              Ready
            </motion.span>
          </div>
        </div>
      </div>

      {/* Finishing Flash */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ delay: 9.8, duration: 0.2 }}
        className="absolute inset-0 bg-white z-[10000]"
      />
    </motion.div>
  );
}
