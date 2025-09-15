'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { Users, Plus, LogIn, LogOut, UserPlus, Copy, Check } from 'lucide-react';
import { useCollaboration } from '@/contexts/CollaborationContext';
import { User } from '@/types/collaboration';

const generateUserColor = () => {
  const colors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-red-500',
    'bg-teal-500',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export default function TeamPage() {
  const { state, joinRoom, leaveRoom, createRoom } = useCollaboration();
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [showJoinRoom, setShowJoinRoom] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCreateRoom = () => {
    if (!roomName.trim() || !userName.trim()) return;

    const user: User = {
      id: Math.random().toString(36).substring(2, 9),
      name: userName.trim(),
      email: userEmail.trim(),
      color: generateUserColor(),
    };

    const newRoomId = createRoom(roomName.trim(), user);
    setShowCreateRoom(false);
    setRoomName('');
    setUserName('');
    setUserEmail('');
  };

  const handleJoinRoom = () => {
    if (!roomId.trim() || !userName.trim()) return;

    const user: User = {
      id: Math.random().toString(36).substring(2, 9),
      name: userName.trim(),
      email: userEmail.trim(),
      color: generateUserColor(),
    };

    joinRoom(roomId.trim().toUpperCase(), user);
    setShowJoinRoom(false);
    setRoomId('');
    setUserName('');
    setUserEmail('');
  };

  const handleLeaveRoom = () => {
    leaveRoom();
  };

  const copyRoomId = () => {
    if (state.currentRoom) {
      navigator.clipboard.writeText(state.currentRoom.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-2">
            <Users className="h-6 w-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Team Collaboration</h1>
          </div>
          <p className="text-gray-600">
            Create or join a room to collaborate on property selections with your team.
          </p>
        </div>

        {!state.currentRoom ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Create Room */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-center mb-6">
                <Plus className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Create New Room</h2>
                <p className="text-gray-600">
                  Start a new collaboration session with your team.
                </p>
              </div>

              {!showCreateRoom ? (
                <button
                  onClick={() => setShowCreateRoom(true)}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Create Room
                </button>
              ) : (
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Room name (e.g., Q1 Office Search)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Your name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                  />
                  <input
                    type="email"
                    placeholder="Your email (optional)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={handleCreateRoom}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Create
                    </button>
                    <button
                      onClick={() => setShowCreateRoom(false)}
                      className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Join Room */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-center mb-6">
                <LogIn className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Join Existing Room</h2>
                <p className="text-gray-600">
                  Enter a room code to join your team's session.
                </p>
              </div>

              {!showJoinRoom ? (
                <button
                  onClick={() => setShowJoinRoom(true)}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
                >
                  Join Room
                </button>
              ) : (
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Room code (e.g., ABC123)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md uppercase"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  />
                  <input
                    type="text"
                    placeholder="Your name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                  />
                  <input
                    type="email"
                    placeholder="Your email (optional)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={handleJoinRoom}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
                    >
                      Join
                    </button>
                    <button
                      onClick={() => setShowJoinRoom(false)}
                      className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Room Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-semibold mb-1">{state.currentRoom.name}</h2>
                  <p className="text-gray-600">Room Code: {state.currentRoom.id}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={copyRoomId}
                    className="flex items-center space-x-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                  <button
                    onClick={handleLeaveRoom}
                    className="flex items-center space-x-1 px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Leave Room</span>
                  </button>
                </div>
              </div>

              {/* Team Members */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Team Members ({state.onlineUsers.length})</h3>
                <div className="flex flex-wrap gap-2">
                  {state.onlineUsers.map(user => (
                    <div
                      key={user.id}
                      className="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-full"
                    >
                      <div className={`w-3 h-3 rounded-full ${user.color}`}></div>
                      <span className="text-sm font-medium">{user.name}</span>
                      {user.id === state.currentUser?.id && (
                        <span className="text-xs text-gray-500">(You)</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Team Favorites */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Team Favorites</h3>
              {state.teamFavorites.length > 0 ? (
                <div className="space-y-3">
                  {state.teamFavorites.map(favorite => (
                    <div
                      key={`${favorite.propertyId}-${favorite.userId}`}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <div className="font-medium">Property ID: {favorite.propertyId}</div>
                        <div className="text-sm text-gray-600">
                          Added by {favorite.userName} on{' '}
                          {new Date(favorite.addedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <a
                        href={`/property/${favorite.propertyId}`}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        View Property
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">
                  No team favorites yet. Start browsing properties and add some to your team's list!
                </p>
              )}
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-semibold text-blue-900 mb-2">How to Collaborate</h3>
              <ul className="text-blue-800 text-sm space-y-1">
                <li>• Share the room code <strong>{state.currentRoom.id}</strong> with your team members</li>
                <li>• Browse properties and click the heart icon to add to team favorites</li>
                <li>• All team members will see the same favorites in real-time</li>
                <li>• Use the Notes feature on property pages for team discussions</li>
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}