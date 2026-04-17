import { 
  collection, 
  query, 
  where, 
  getDocs, 
  Timestamp,
  doc,
  getDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type UserRole = 'Admin' | 'Branch Manager' | 'Employee' | 'Secretary';

export interface TimeSlot {
  start: string; // e.g., "08:00"
  end: string;   // e.g., "10:00"
  id: string;
}

/**
 * Validation Logic Engine
 * -----------------------
 * Secretaries: 48 hours minimum advance notice.
 * Employees: 24 hours minimum advance notice.
 */
export const validateTimeConstraints = (
  role: UserRole, 
  bookingDate: Date, 
  bookingType: string
): { valid: boolean; message?: string } => {
  const now = new Date();
  const diffInHours = (bookingDate.getTime() - now.getTime()) / (1000 * 60 * 60);

  // Administrative bypass (optional, but usually helpful)
  if (role === 'Admin' || role === 'Branch Manager') return { valid: true };

  if (bookingType === 'Multi-Purpose') {
    if (diffInHours < 48) {
      return { 
        valid: false, 
        message: "Multi-Purpose rooms must be reserved at least 48 hours in advance." 
      };
    }
  }

  if (bookingType === 'Exceptional' || bookingType === 'Lecture') {
    if (diffInHours < 24) {
      return { 
        valid: false, 
        message: "Lecture halls / Exceptional bookings must be made at least 24 hours in advance." 
      };
    }
  }

  return { valid: true };
};

/**
 * Conflict Prevention Algorithm
 * ----------------------------
 * Ensures no room is booked for the same date and time.
 * Note: In a production app, this should also be enforced by Firestore transactions or unique constraints.
 */
export const checkRoomAvailability = async (
  roomId: string, 
  date: string, 
  startTime: string, 
  endTime: string
): Promise<boolean> => {
  const bookingsRef = collection(db, 'bookings');
  
  // Basic query for the same room on the same date
  const q = query(
    bookingsRef,
    where('roomId', '==', roomId),
    where('date', '==', date),
    where('status', 'in', ['Approved', 'AdminApproved']) 
  );

  let snapshot;
  try {
    snapshot = await getDocs(q);
  } catch (err: any) {
    handleFirestoreError(err, OperationType.LIST, 'bookings');
    throw err;
  }
  
  for (const doc of snapshot.docs) {
    const booking = doc.data();
    // Simple overlap check: (start1 < end2) && (end1 > start2)
    if (startTime < booking.endTime && endTime > booking.startTime) {
      return false; // Conflict found
    }
  }

  return true; // Available
};

/**
 * Alternative Rejection logic
 * --------------------------
 * Admin logic for rejecting with suggestions.
 */
export interface RejectionPayload {
  reason: string;
  alternativeTime?: string;
  alternativeRoom?: string;
}

/**
 * Dynamic Slot Manager
 * --------------------
 * Fetches time slots from global settings, allowing for Ramadan adjustments.
 */
export const getSystemTimeSlots = async (): Promise<TimeSlot[]> => {
  try {
    const settingsDoc = await getDoc(doc(db, 'settings', 'global'));
    if (settingsDoc.exists()) {
      const data = settingsDoc.data();
      const baseSlots = data.timeSlots || [];
      const isRamadan = data.ramadanMode || false;

      if (isRamadan) {
        // Shift slots for Ramadan (shorten sessions by 15 mins and end earlier)
        return baseSlots.map((s: TimeSlot) => {
          const [startH, startM] = s.start.split(':').map(Number);
          const [endH, endM] = s.end.split(':').map(Number);
          
          // Simplify: Ramadan slots end 15 mins earlier
          let newEndM = endM - 15;
          let newEndH = endH;
          if (newEndM < 0) {
            newEndM += 60;
            newEndH -= 1;
          }
          
          return {
            ...s,
            end: `${String(newEndH).padStart(2, '0')}:${String(newEndM).padStart(2, '0')}`
          };
        });
      }
      return baseSlots;
    }
  } catch (error) {
    console.error("Error fetching settings:", error);
  }
  
  // Default slots if none configured
  return [
    { id: '1', start: '08:30', end: '10:00' },
    { id: '2', start: '10:15', end: '11:45' },
    { id: '3', start: '12:00', end: '13:30' },
    { id: '4', start: '13:45', end: '15:15' }
  ];
};
