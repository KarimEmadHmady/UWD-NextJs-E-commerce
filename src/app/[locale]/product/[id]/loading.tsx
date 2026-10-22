import Skeleton from '@/components/common/Skeleton';

/**
 * Clean & Minimal Product Loading Skeleton
 */
export default function Loading() {
  return (
    <div className="min-h-screen bg-neutral-50/60 pb-16 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Main Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            
            {/* Left: Big Product Image Block */}
            <div className="lg:col-span-5">
              <Skeleton className="w-full aspect-square rounded-2xl" />
            </div>

            {/* Right: Big Clean Info Blocks */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                {/* Title */}
                <Skeleton className="w-3/4 h-10 rounded-xl" />
                
                {/* Rating & Tag */}
                <Skeleton className="w-48 h-6 rounded-lg" />

                {/* Price Block */}
                <Skeleton className="w-full h-24 rounded-2xl" />

                {/* Description Block */}
                <Skeleton className="w-full h-20 rounded-2xl" />
              </div>

              {/* Action Buttons */}
              <div className="space-y-4 pt-4">
                <div className="flex gap-4">
                  <Skeleton className="flex-1 h-14 rounded-xl" />
                  <Skeleton className="flex-1 h-14 rounded-xl" />
                </div>
                <Skeleton className="w-full h-12 rounded-xl" />
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Details Block */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
          <Skeleton className="w-64 h-8 rounded-xl mb-6" />
          <Skeleton className="w-full h-40 rounded-2xl" />
        </div>

      </div>
    </div>
  );
}