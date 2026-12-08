import { History, IndianRupee, Utensils, MapPin, Users } from 'lucide-react';

const STRENGTHS = [
  {
    title: '~16 Years of Experience',
    description:
      'Over a decade and a half serving Bihar Sharif—growing steadily from a street food cart into an established restaurant.',
    icon: History,
  },
  {
    title: 'Pocket-Friendly Pricing',
    description:
      'Thoughtful value combos like 2 Egg Roll (₹50) and 2 Chilli 2 Paratha (₹60) made for students and everyday meals.',
    icon: IndianRupee,
  },
  {
    title: 'Wide Fast-Food Variety',
    description:
      'One kitchen for Indo-Chinese chowmein, dry & gravy chilli, manchurian, flaky rolls, parathas, and biryani.',
    icon: Utensils,
  },
  {
    title: 'Easy Station Road Location',
    description:
      'Conveniently situated at Kalyanpur, Station Road in Bihar Sharif for quick takeaway pickups and dine-in visits.',
    icon: MapPin,
  },
  {
    title: 'Long-Standing Local Trust',
    description:
      'Built through familiar faces, regular college students, and local families across Nalanda.',
    icon: Users,
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-14 sm:py-20 bg-[#FFFDF9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C83226]">
            Why Visit Us
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] mt-1">
            Simple Food, Honest Value, Familiar Faces
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] mt-2">
            No inflated claims—just the real reasons neighbours and students drop by Pappu&apos;s Fast
            Food.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {STRENGTHS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E8DFD1] bg-white p-6 hover:border-[#C83226]/35 hover:shadow-sm transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#1C1917]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#57534E] mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
