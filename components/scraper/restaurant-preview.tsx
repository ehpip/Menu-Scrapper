'use client';

import React, { useState } from 'react';
import { Restaurant } from '@/types/restaurant';
import { MapPin, Star, UtensilsCrossed, Edit2, Check, Store as StoreIcon } from 'lucide-react';

interface RestaurantPreviewProps {
  restaurant: Restaurant;
  totalItems: number;
  totalCategories: number;
  onUpdateRestaurant?: (updated: Restaurant) => void;
}

export const RestaurantPreview: React.FC<RestaurantPreviewProps> = ({
  restaurant,
  totalItems,
  totalCategories,
  onUpdateRestaurant,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(restaurant.name);
  const [address, setAddress] = useState(restaurant.address || '');
  const [description, setDescription] = useState(restaurant.description || '');

  const handleSave = () => {
    if (onUpdateRestaurant) {
      onUpdateRestaurant({
        ...restaurant,
        name: name.trim() || restaurant.name,
        address: address.trim(),
        description: description.trim(),
      });
    }
    setIsEditing(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs my-4">
      <div className="relative h-36 sm:h-44 bg-slate-800 overflow-hidden">
        {restaurant.image ? (
          <img
            src={restaurant.image}
            alt={restaurant.name}
            className="w-full h-full object-cover opacity-80"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-emerald-800 to-teal-900 flex items-center justify-center">
            <StoreIcon className="w-12 h-12 text-white/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />

        <div className="absolute top-3 right-3 flex items-center gap-2">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/80 hover:bg-slate-900 backdrop-blur-md text-white text-xs font-medium rounded-lg border border-white/20 shadow-xs transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit Info
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg shadow-xs transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              Save
            </button>
          )}
        </div>

        <div className="absolute bottom-3 left-4 right-4 text-white">
          {!isEditing ? (
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/90 text-white backdrop-blur-xs">
                  {restaurant.category || 'Indonesian Cuisine'}
                </span>
                {restaurant.rating && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-500/40">
                    <Star className="w-3 h-3 fill-amber-300" />
                    {restaurant.rating}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold mt-1 tracking-tight text-white drop-shadow-sm">
                {restaurant.name}
              </h1>
            </div>
          ) : (
            <div className="space-y-1.5">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Restaurant Name"
                className="w-full px-3 py-1 bg-slate-900/90 border border-slate-700 text-white rounded text-sm focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 text-sm bg-slate-50/50 dark:bg-slate-950/50">
        <div className="space-y-1">
          {!isEditing ? (
            <>
              {restaurant.address && (
                <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{restaurant.address}</span>
                </div>
              )}
              {restaurant.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                  &quot;{restaurant.description}&quot;
                </p>
              )}
            </>
          ) : (
            <div className="space-y-2 w-full max-w-lg">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Address"
                className="w-full px-3 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs rounded text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="w-full px-3 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs rounded text-slate-900 dark:text-slate-100"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-700 dark:text-slate-300">
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
            <UtensilsCrossed className="w-4 h-4 text-emerald-600" />
            <span>
              <strong className="text-emerald-600 dark:text-emerald-400">{totalItems}</strong> Items
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
            <span>
              <strong className="text-emerald-600 dark:text-emerald-400">{totalCategories}</strong> Categories
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
