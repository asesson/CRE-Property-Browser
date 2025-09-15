'use client';

import Link from 'next/link';
import { Building2, Heart, Users, Upload } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <Building2 className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">
                CRE Browser
              </span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
            >
              Properties
            </Link>
            <Link
              href="/favorites"
              className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
            >
              <Heart className="h-4 w-4" />
              <span>Favorites</span>
            </Link>
            <Link
              href="/team"
              className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
            >
              <Users className="h-4 w-4" />
              <span>Team</span>
            </Link>
            <div className="flex space-x-2">
              <Link
                href="/upload"
                className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Data</span>
              </Link>
              <Link
                href="/upload-images"
                className="bg-green-600 text-white hover:bg-green-700 px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Images</span>
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}