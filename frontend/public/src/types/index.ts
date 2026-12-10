export interface User {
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
}

export interface Crop {
  id: string;
  farmer_id: string;
  name: string;
  grade: string;
  quantity: string;
  price: string;
  location: string;
  status: "growing" | "ready" | "sold";
  created_at: string;
}

export interface CropListing {
  id: string;
  farmer_id: string;
  crop: string;
  grade: string;
  price: string;
  quantity: string;
  status: "open" | "sold";
  bids: number;
  created_at: string;
}

export interface WorkRequest {
  id: string;
  farmer_id: string;
  title: string;
  location: string;
  lat: number;
  lng: number;
  pay: string;
  duration: string;
  status: "pending" | "accepted" | "completed";
  created_at: string;
}

export interface PurchaseOffer {
  id: string;
  buyer_id: string;
  listing_id: string;
  crop: string;
  quantity: string;
  price: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
}

export interface OTPRequest {
  phone: string;
  role: string;
  name: string;
}

export interface OTPResponse {
  userId: string;
  otp: string;
  message: string;
}

export interface AuthToken {
  token: string;
  user: User;
}
