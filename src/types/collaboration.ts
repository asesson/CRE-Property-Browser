export interface User {
  id: string;
  name: string;
  email: string;
  color: string; // for visual identification
}

export interface Note {
  id: string;
  propertyId: string;
  userId: string;
  userName: string;
  content: string;
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamFavorite {
  propertyId: string;
  userId: string;
  userName: string;
  addedAt: Date;
}

export interface Room {
  id: string;
  name: string;
  users: User[];
  favorites: TeamFavorite[];
  notes: Note[];
  createdAt: Date;
}

export interface CollaborationState {
  currentUser: User | null;
  currentRoom: Room | null;
  personalFavorites: string[];
  teamFavorites: TeamFavorite[];
  notes: Note[];
  onlineUsers: User[];
}