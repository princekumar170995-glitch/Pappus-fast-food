import { Clock, Utensils, Store, HeartHandshake } from 'lucide-react';
import { STORY_KITCHEN_IMAGE } from '../data/seedData';
import DishImage from './DishImage';

const MILESTONES = [
  {
    step: 'Chapter 1 • The Early Days',
    title: 'Started as a Humble Food Cart',
    description:
      'Around 16 years ago, Pappu’s Fast Food began as a modest street-side food cart, serving hot rolls and wok-tossed noodles straight from the tawa and kadhai.',
    icon: Utensils,
  },
  {
    step: 'Chapter 2 • Building Trust',
    title: 'Becoming a Daily Student & Local Hangout',
    description:
      'Consistent flavours, filling portions, and pocket-friendly combos brought students, commuters, and neighbouring families back evening after evening.',
    icon: HeartHandshake,
  },
  {
    step: 'Chapter 3 • Today on Station Road',
    title: 'Grown into a Neighbourhood Restaurant',
    description:
      'From those early cart days, the kitchen has grown into a dedicated small restaurant in Kalyanpur, Station Road, Bihar Sharif—serving chowmein, rolls, chilli-paratha, manchurian, and biryani.',
    icon: Store,
  },
];

export default function StorySection() {
  return (
    <section id="story" className="py-14 sm:py-20 bg-[#F5EFE6]/70 border-y border-[#E8DFD1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Image & Heritage Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl overflow-hidden border border-[#E8DFD1] bg-white p-2.5 shadow-md">
            <div className="group rounded-2xl overflow-hidden aspect-[4/3]">
              <DishImage
                src={STORY_KITCHEN_IMAGE}
                alt="Representative street-style rolls and fast food preparation"
                className="w-full h-full"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8DFD1] bg-white p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="font-display text-lg font-extrabold text-[#1C1917]">
                Approx. 16 Years of Service
              </p>
              <p className="text-sm text-[#57534E]">
                Rooted in Kalyanpur, Station Road, Bihar Sharif.
              </p>
            </div>
          </div>
        </div>

        {/* Right Timeline */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C83226]">
              Our Journey
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] mt-1">
              From a Small Food Cart to Your Neighbourhood Kitchen
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] mt-2 leading-relaxed">
              Every plate served at Pappu&apos;s Fast Food carries nearly 16 years of local
              familiarity—built plate by plate with students, families, and Station Road regulars.
            </p>
          </div>

          <div className="space-y-4">
            {MILESTONES.map((milestone) => {
              const Icon = milestone.icon;
              return (
                <div
                  key={milestone.title}
                  className="relative rounded-2xl border border-[#E8DFD1] bg-white p-5 flex gap-4 shadow-2xs"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#FEF2F2] text-[#C83226] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                      {milestone.step}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#1C1917] mt-0.5">
                      {milestone.title}
                    </h3>
                    <p className="text-sm text-[#57534E] mt-1 leading-relaxed">
                      {milestone.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
