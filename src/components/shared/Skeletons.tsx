import React from 'react';

export function CardSkeleton() {
  return (
    <div className="bg-bg-card border border-border-custom rounded-xl p-6 space-y-6 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-3 w-16 bg-border-custom rounded" />
        <div className="h-3 w-24 bg-border-custom rounded" />
      </div>
      <div className="space-y-3">
        <div className="h-6 w-3/4 bg-border-custom rounded" />
        <div className="h-6 w-1/2 bg-border-custom rounded" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-full bg-border-custom rounded" />
        <div className="h-4 w-5/6 bg-border-custom rounded" />
      </div>
      <div className="border-t border-border-custom pt-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-border-custom" />
          <div className="h-3 w-16 bg-border-custom rounded" />
        </div>
        <div className="h-3 w-12 bg-border-custom rounded" />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-8 animate-pulse">
      <div className="space-y-4 text-center">
        <div className="h-4 w-20 bg-border-custom rounded mx-auto" />
        <div className="h-10 w-3/4 bg-border-custom rounded mx-auto" />
        <div className="h-10 w-1/2 bg-border-custom rounded mx-auto" />
        <div className="flex justify-center items-center gap-4 pt-4">
          <div className="w-8 h-8 rounded-full bg-border-custom" />
          <div className="h-3 w-24 bg-border-custom rounded" />
          <div className="h-3 w-16 bg-border-custom rounded" />
        </div>
      </div>
      <div className="h-64 w-full bg-border-custom rounded-lg" />
      <div className="space-y-4 pt-4">
        <div className="h-4 w-full bg-border-custom rounded" />
        <div className="h-4 w-full bg-border-custom rounded" />
        <div className="h-4 w-5/6 bg-border-custom rounded" />
        <div className="h-4 w-full bg-border-custom rounded" />
        <div className="h-4 w-2/3 bg-border-custom rounded" />
      </div>
    </div>
  );
}
