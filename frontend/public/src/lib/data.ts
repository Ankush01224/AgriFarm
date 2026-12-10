import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "khetconnect.json");

export interface StoredUser {
  id: string;
  name: string;
  phone: string;
  role: "farmer" | "worker" | "buyer";
  location: string;
  lat: number;
  lng: number;
  language: string;
  rating: number;
  verified: boolean;
  created_at: string;
  password_hash?: string;
  otp?: string;
}

export interface StoredCrop {
  id: string; farmer_id: string; name: string; grade: string; quantity: string; price: string;
  location: string; status: string; created_at: string;
}

export interface StoredListing {
  id: string; farmer_id: string; crop: string; grade: string; price: string; quantity: string;
  location?: string; status: string; bids: number; created_at: string;
}

export interface StoredWorkRequest {
  id: string; farmer_id: string; title: string; location: string; lat: number; lng: number;
  pay: string; duration: string; status: string; created_at: string;
}

export interface StoredOffer {
  id: string; buyer_id: string; listing_id: string; crop: string; quantity: string;
  price: string; status: string; created_at: string;
}

export interface StoredApplication {
  id: string; worker_id: string; worker_name: string; work_id: string; status: string; created_at: string;
}

export interface DataStore {
  users: Record<string, StoredUser>;
  crops: StoredCrop[];
  cropListings: StoredListing[];
  workRequests: StoredWorkRequest[];
  purchaseOffers: StoredOffer[];
  workApplications: StoredApplication[];
}

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getDefaultData(): DataStore {
  return {
    users: {},
    crops: [
      { id: "CRP-001", farmer_id: "USR-001", name: "Basmati Rice", grade: "A1", quantity: "500q", price: "₹3,200/q", location: "Punjab", status: "ready", created_at: new Date().toISOString() },
      { id: "CRP-002", farmer_id: "USR-002", name: "Wheat", grade: "Premium", quantity: "1000q", price: "₹2,275/q", location: "Haryana", status: "ready", created_at: new Date().toISOString() },
      { id: "CRP-003", farmer_id: "USR-003", name: "Cotton", grade: "Medium Staple", quantity: "200q", price: "₹6,150/q", location: "Gujarat", status: "growing", created_at: new Date().toISOString() },
      { id: "CRP-004", farmer_id: "USR-004", name: "Sugar", grade: "M-30", quantity: "300q", price: "₹4,850/q", location: "Uttar Pradesh", status: "ready", created_at: new Date().toISOString() },
    ],
    cropListings: [
      { id: "LOT-2847", farmer_id: "USR-001", crop: "Basmati Rice", grade: "A1", price: "₹3,200/quintal", quantity: "500q", bids: 12, status: "active", created_at: new Date().toISOString() },
      { id: "LOT-2848", farmer_id: "USR-002", crop: "Wheat", grade: "Premium", price: "₹2,275/quintal", quantity: "1000q", bids: 8, status: "active", created_at: new Date().toISOString() },
      { id: "LOT-2849", farmer_id: "USR-003", crop: "Tomato", grade: "Grade A", price: "₹1,850/quintal", quantity: "200q", bids: 15, status: "active", created_at: new Date().toISOString() },
    ],
    workRequests: [
      { id: "WR-001", farmer_id: "USR-001", title: "Wheat Harvest", location: "Mandi Board, Punjab", lat: 30.73, lng: 76.78, pay: "₹1,200/day", duration: "3-Day Contract", status: "pending", created_at: new Date().toISOString() },
      { id: "WR-002", farmer_id: "USR-002", title: "Spray Pesticides", location: "FPO Zone, Patiala", lat: 30.28, lng: 76.38, pay: "₹950/day", duration: "2-Day Contract", status: "pending", created_at: new Date().toISOString() },
      { id: "WR-003", farmer_id: "USR-004", title: "Loading & Unloading", location: "Amritsar Depot", lat: 31.63, lng: 74.87, pay: "₹1,500/day", duration: "1-Day Contract", status: "pending", created_at: new Date().toISOString() },
    ],
    purchaseOffers: [],
    workApplications: [],
  };
}

function loadData(): DataStore {
  ensureDataDir();
  if (existsSync(DATA_FILE)) {
    try {
      const raw = readFileSync(DATA_FILE, "utf-8");
      const stored = JSON.parse(raw) as Partial<DataStore>;
      return {
        ...getDefaultData(),
        ...stored,
        users: stored.users || {},
        crops: stored.crops || [],
        cropListings: stored.cropListings || [],
        workRequests: stored.workRequests || [],
        purchaseOffers: stored.purchaseOffers || [],
        workApplications: stored.workApplications || [],
      };
    } catch {
      return getDefaultData();
    }
  }
  const data = getDefaultData();
  saveData(data);
  return data;
}

function saveData(data: DataStore) {
  ensureDataDir();
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function getData(): DataStore {
  return loadData();
}

export { getData, saveData, loadData };

