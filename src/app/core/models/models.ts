// TypeScript interfaces matching the backend.
// Single file - simpler for a small project.

export type IssueStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type Role = 'USER' | 'ADMIN';

// --- User / auth ---
export interface User {
  id?: number;
  name: string;
  email: string;
  password?: string;   // only sent on signup/login, never received
  role: Role;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// --- Lookup ---
export interface Location {
  id: number;
  building: string;
  floor: string;
  wing: string | null;
  odc: string | null;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  departmentName: string;
}

export interface Department {
  id: number;
  name: string;
  email: string;
}

// --- Issue ---
export interface CreateIssueRequest {
  title: string;
  description: string;
  categoryId: number;
  locationId: number;
  reporterName: string;
  reporterEmployeeId: string;
  reporterEmail: string;
}

export interface UpdateStatusRequest {
  status: IssueStatus;
  note?: string;
}

export interface IssueResponse {
  id: number;
  ticketNumber: string;
  title: string;
  description: string;
  status: IssueStatus;
  resolutionNote: string | null;
  categoryName: string;
  departmentName: string;
  reporterName: string;
  reporterEmployeeId: string;
  reporterEmail: string;
  building: string;
  floor: string;
  wing: string | null;
  odc: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
}
