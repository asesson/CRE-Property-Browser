'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CollaborationState, User, Room, TeamFavorite, Note } from '@/types/collaboration';

interface CollaborationContextType {
  state: CollaborationState;
  joinRoom: (roomId: string, user: User) => void;
  leaveRoom: () => void;
  addTeamFavorite: (propertyId: string) => void;
  removeTeamFavorite: (propertyId: string) => void;
  addNote: (propertyId: string, content: string, isPrivate: boolean) => void;
  updateNote: (noteId: string, content: string) => void;
  deleteNote: (noteId: string) => void;
  createRoom: (roomName: string, user: User) => string;
}

const CollaborationContext = createContext<CollaborationContextType | null>(null);

export const useCollaboration = () => {
  const context = useContext(CollaborationContext);
  if (!context) {
    throw new Error('useCollaboration must be used within a CollaborationProvider');
  }
  return context;
};

interface CollaborationProviderProps {
  children: ReactNode;
}

export const CollaborationProvider = ({ children }: CollaborationProviderProps) => {
  const [state, setState] = useState<CollaborationState>({
    currentUser: null,
    currentRoom: null,
    personalFavorites: [],
    teamFavorites: [],
    notes: [],
    onlineUsers: [],
  });

  useEffect(() => {
    // Load personal favorites from localStorage
    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
      try {
        const favorites = JSON.parse(savedFavorites);
        setState(prev => ({ ...prev, personalFavorites: favorites }));
      } catch (error) {
        console.error('Error loading personal favorites:', error);
      }
    }

    // Load notes from localStorage
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
      try {
        const notes = JSON.parse(savedNotes);
        setState(prev => ({ ...prev, notes }));
      } catch (error) {
        console.error('Error loading notes:', error);
      }
    }
  }, []);

  const createRoom = (roomName: string, user: User): string => {
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const room: Room = {
      id: roomId,
      name: roomName,
      users: [user],
      favorites: [],
      notes: [],
      createdAt: new Date(),
    };

    setState(prev => ({
      ...prev,
      currentRoom: room,
      currentUser: user,
      onlineUsers: [user],
    }));

    // Save room to localStorage
    localStorage.setItem(`room_${roomId}`, JSON.stringify(room));
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    return roomId;
  };

  const joinRoom = (roomId: string, user: User) => {
    // Load room from localStorage
    const savedRoom = localStorage.getItem(`room_${roomId}`);
    if (savedRoom) {
      try {
        const room: Room = JSON.parse(savedRoom);
        const updatedRoom = {
          ...room,
          users: room.users.some(u => u.id === user.id) 
            ? room.users 
            : [...room.users, user]
        };

        setState(prev => ({
          ...prev,
          currentRoom: updatedRoom,
          currentUser: user,
          teamFavorites: updatedRoom.favorites,
          onlineUsers: updatedRoom.users,
        }));

        localStorage.setItem(`room_${roomId}`, JSON.stringify(updatedRoom));
        localStorage.setItem('currentUser', JSON.stringify(user));
      } catch (error) {
        console.error('Error joining room:', error);
      }
    }
  };

  const leaveRoom = () => {
    setState(prev => ({
      ...prev,
      currentRoom: null,
      currentUser: null,
      teamFavorites: [],
      onlineUsers: [],
    }));
    
    localStorage.removeItem('currentUser');
  };

  const addTeamFavorite = (propertyId: string) => {
    if (!state.currentUser || !state.currentRoom) return;

    const teamFavorite: TeamFavorite = {
      propertyId,
      userId: state.currentUser.id,
      userName: state.currentUser.name,
      addedAt: new Date(),
    };

    const updatedRoom = {
      ...state.currentRoom,
      favorites: [...state.currentRoom.favorites, teamFavorite]
    };

    setState(prev => ({
      ...prev,
      currentRoom: updatedRoom,
      teamFavorites: updatedRoom.favorites,
    }));

    localStorage.setItem(`room_${state.currentRoom.id}`, JSON.stringify(updatedRoom));
  };

  const removeTeamFavorite = (propertyId: string) => {
    if (!state.currentUser || !state.currentRoom) return;

    const updatedRoom = {
      ...state.currentRoom,
      favorites: state.currentRoom.favorites.filter(
        fav => !(fav.propertyId === propertyId && fav.userId === state.currentUser!.id)
      )
    };

    setState(prev => ({
      ...prev,
      currentRoom: updatedRoom,
      teamFavorites: updatedRoom.favorites,
    }));

    localStorage.setItem(`room_${state.currentRoom.id}`, JSON.stringify(updatedRoom));
  };

  const addNote = (propertyId: string, content: string, isPrivate: boolean) => {
    if (!state.currentUser) return;

    const note: Note = {
      id: Math.random().toString(36).substring(2, 9),
      propertyId,
      userId: state.currentUser.id,
      userName: state.currentUser.name,
      content,
      isPrivate,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedNotes = [...state.notes, note];
    setState(prev => ({ ...prev, notes: updatedNotes }));
    localStorage.setItem('notes', JSON.stringify(updatedNotes));

    // If not private and in a room, add to room notes
    if (!isPrivate && state.currentRoom) {
      const updatedRoom = {
        ...state.currentRoom,
        notes: [...state.currentRoom.notes, note]
      };
      setState(prev => ({ ...prev, currentRoom: updatedRoom }));
      localStorage.setItem(`room_${state.currentRoom.id}`, JSON.stringify(updatedRoom));
    }
  };

  const updateNote = (noteId: string, content: string) => {
    const updatedNotes = state.notes.map(note =>
      note.id === noteId
        ? { ...note, content, updatedAt: new Date() }
        : note
    );

    setState(prev => ({ ...prev, notes: updatedNotes }));
    localStorage.setItem('notes', JSON.stringify(updatedNotes));
  };

  const deleteNote = (noteId: string) => {
    const updatedNotes = state.notes.filter(note => note.id !== noteId);
    setState(prev => ({ ...prev, notes: updatedNotes }));
    localStorage.setItem('notes', JSON.stringify(updatedNotes));
  };

  return (
    <CollaborationContext.Provider
      value={{
        state,
        joinRoom,
        leaveRoom,
        addTeamFavorite,
        removeTeamFavorite,
        addNote,
        updateNote,
        deleteNote,
        createRoom,
      }}
    >
      {children}
    </CollaborationContext.Provider>
  );
};