
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Shield, Users, BookOpen, Star, CheckCircle, Search, ArrowRight } from 'lucide-react';
import spiritualCoupleImg from '../../assets/img/spiritual-couple.jpg';
import groomBrideHandsImg from '../../assets/img/groom-bride-hands.jpg';
import coupleSideViewImg from '../../assets/img/couple-side-view.jpg';


// Animation Helper
const AnimatedSection = ({ children, className = "", delay = "0s", animation = "animate-slide-up" }) => (
    <div className={`${animation} ${className}`} style={{ animationDelay: delay }}>
        {children}
    </div>
);

const SearchBar = () => {
    const navigate = useNavigate();
    const [searchData, setSearchData] = React.useState({
        gender: '',
        min_age: '18',
        max_age: '70',
        religion: ''
    });

    const handleSearch = () => {
        const params = new URLSearchParams();
        if (searchData.gender) params.append('gender', searchData.gender);
        if (searchData.min_age) params.append('min_age', searchData.min_age);
        if (searchData.max_age) params.append('max_age', searchData.max_age);
        if (searchData.religion) params.append('religion', searchData.religion);
        navigate(`/matchmaking?${params.toString()}`);
    };

    return (
        <div className="bg-white/95 backdrop-blur-xl p-6 rounded-2xl shadow-2xl shadow-pink-100/50 max-w-5xl mx-auto mt-6 relative z-20 mx-4 lg:mx-auto border border-pink-100">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <select
                    className="input-field border-pink-200 bg-pink-50/30 text-gray-700 focus:ring-pink-200 focus:border-pink-500 font-medium"
                    value={searchData.gender}
                    onChange={(e) => setSearchData({ ...searchData, gender: e.target.value })}
                >
                    <option value="">Any Gender</option>
                    <option value="female">Bride</option>
                    <option value="male">Groom</option>
                </select>
                <select
                    className="input-field border-pink-200 bg-pink-50/30 text-gray-700 focus:ring-pink-200 focus:border-pink-500 font-medium"
                    value={searchData.min_age}
                    onChange={(e) => setSearchData({ ...searchData, min_age: e.target.value })}
                >
                    {[...Array(53)].map((_, i) => <option key={i} value={i + 18}>{i + 18} Yrs</option>)}
                </select>
                <select
                    className="input-field border-pink-200 bg-pink-50/30 text-gray-700 focus:ring-pink-200 focus:border-pink-500 font-medium"
                    value={searchData.max_age}
                    onChange={(e) => setSearchData({ ...searchData, max_age: e.target.value })}
                >
                    {[...Array(53)].map((_, i) => <option key={i} value={i + 18}>{i + 18} Yrs</option>)}
                </select>
                <select
                    className="input-field border-pink-200 bg-pink-50/30 text-gray-700 focus:ring-pink-200 focus:border-pink-500 font-medium"
                    value={searchData.religion}
                    onChange={(e) => setSearchData({ ...searchData, religion: e.target.value })}
                >
                    <option value="">Select Religion</option>
                    <option value="hindu">Hindu</option>
                    <option value="jain">Jain</option>
                    <option value="sikh">Sikh</option>
                </select>
                <button
                    onClick={handleSearch}
                    className="bg-gradient-to-r from-pink-600 to-purple-700 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-pink-500/30 hover:scale-[1.02] transition-all uppercase tracking-wide text-sm py-3"
                >
                    Search
                </button>
            </div>
        </div>
    );
};

const StepCard = ({ number, title, description, icon: Icon }) => (
    <div className="flex flex-col items-center text-center group cursor-pointer relative z-10 w-full md:w-auto">
        <div className="w-28 h-28 rounded-full bg-gradient-to-br from-pink-50 to-purple-50 p-[2px] mb-6 shadow-lg group-hover:shadow-pink-200/50 transition-all duration-500 group-hover:-translate-y-2">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center relative overflow-hidden group-hover:bg-gradient-to-br group-hover:from-pink-50/50 group-hover:to-purple-50/50 transition-colors">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-400 to-purple-500 opacity-20"></div>
                <div className="absolute -bottom-3 bg-gradient-to-r from-pink-600 to-purple-600 px-3 py-1 rounded-full text-[10px] font-bold text-white tracking-widest shadow-sm z-20">
                    STEP {number}
                </div>
                <Icon className="h-10 w-10 text-pink-600 group-hover:scale-110 transition-transform duration-300 group-hover:text-purple-600" />
            </div>
        </div>
        <h3 className="font-display font-bold text-xl text-gray-900 mb-3 group-hover:text-pink-700 transition-colors">{title}</h3>
        <p className="text-gray-600 text-sm max-w-[200px] leading-relaxed group-hover:text-gray-800 transition-colors">{description}</p>
    </div>
);

const WhyCard = ({ icon: Icon, title, description }) => (
    <div className="group h-80 w-full [perspective:1000px] cursor-pointer">
        <div className="relative h-full w-full transition-all duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateX(180deg)] shadow-xl hover:shadow-2xl rounded-2xl">
            {/* Front Face */}
            <div className="absolute inset-0 h-full w-full rounded-2xl bg-white [backface-visibility:hidden] flex flex-col items-center justify-center p-8 border-b-4 border-pink-500 shadow-sm">
                <div className="mb-6 p-4 bg-pink-50 rounded-full group-hover:scale-110 transition-transform duration-500">
                    <Icon className="h-14 w-14 text-pink-600" />
                </div>
                <h3 className="font-display font-bold text-2xl text-gray-900 text-center">{title}</h3>
                <p className="mt-4 text-xs font-bold text-pink-400 uppercase tracking-widest opacity-60">Hover to see details</p>
            </div>

            {/* Back Face */}
            <div className="absolute inset-0 h-full w-full rounded-2xl bg-gradient-to-br from-pink-600 to-purple-800 [transform:rotateX(180deg)] [backface-visibility:hidden] flex flex-col items-center justify-center p-8 text-white">
                <h3 className="font-display font-bold text-xl mb-4 border-b border-pink-400/30 pb-2">{title}</h3>
                <p className="text-center font-medium leading-relaxed opacity-90">
                    {description}
                </p>
                <div className="mt-6">
                    <CheckCircle className="h-8 w-8 text-pink-300" />
                </div>
            </div>
        </div>
    </div>
);

const TestimonialCard = ({ name, location, text, image, reference }) => (
    <div className="bg-brand-cream p-8 pt-12 rounded-2xl border border-brand-pink/10 relative mt-12 hover:shadow-xl transition-shadow duration-300">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2">
            <div className="w-20 h-20 rounded-full border-4 border-white shadow-md overflow-hidden bg-brand-pink">
                <img src={image} alt={name} className="w-full h-full object-cover" />
            </div>
        </div>
        <div className="flex justify-center gap-1 mb-4 text-yellow-400">
            {[1, 2, 3, 4, 5].map(i => <Star key={i} className="h-4 w-4 fill-current" />)}
        </div>
        <p className="text-gray-700 text-center mb-6 leading-relaxed italic">"{text}"</p>
        <div className="text-center">
            {reference && <p className="text-xs text-brand-pink font-semibold mb-2">{reference}</p>}
            <h4 className="font-bold text-brand-dark">{name}</h4>
            <span className="text-xs text-gray-500">{location}</span>
        </div>
    </div>
);

export default function Home() {
    return (
        <div className="flex flex-col w-full bg-brand-cream">

            {/* Hero Section */}
            <section className="relative h-[600px] overflow-hidden">
                <div className="absolute inset-0 bg-brand-dark/20 z-10"></div>
                {/* Background Image - Ideally this would be the couple image from reference */}
                <img
                    src={spiritualCoupleImg}
                    alt="Spiritual Couple"
                    className="w-full h-full object-cover object-[50%_25%] animate-zoom-out-slow"
                />

                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4">
                    <AnimatedSection animation="animate-fade-in">
                        <p className="text-white text-lg md:text-xl font-medium mb-2 tracking-wider shadow-sm">
                            A Great Initiative by a Group of ISKCON Devotees
                        </p>
                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-elegant font-bold text-white mb-6 drop-shadow-md leading-tight">
                            Find Your Devotional <br /> Life Partner
                        </h1>
                    </AnimatedSection>
                </div>
            </section>

            {/* Marquee Text */}
            <div className="py-4 text-center overflow-hidden bg-brand-cream relative z-20">
                <p className="font-display text-2xl md:text-3xl font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-pink-600 text-transparent bg-clip-text animate-pulse tracking-wide leading-relaxed">
                    Hare Krishna Hare Krishna Krishna Krishna Hare Hare Hare Rama Hare Rama Rama Rama Hare Hare
                </p>
            </div>

            {/* Float Search Bar */}
            <AnimatedSection delay="0.2s">
                <SearchBar />
            </AnimatedSection>

            {/* Welcome Section */}
            <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <AnimatedSection animation="animate-slide-in-right" className="relative h-[400px] hidden lg:block">
                        <div className="absolute top-0 right-10 w-64 h-80 rounded-2xl overflow-hidden border-4 border-white shadow-xl rotate-3 z-10">
                            <img src={coupleSideViewImg} className="w-full h-full object-cover" alt="Groom" />
                        </div>
                        <div className="absolute bottom-0 left-10 w-64 h-80 rounded-2xl overflow-hidden border-4 border-white shadow-xl -rotate-3 z-20">
                            <img src={groomBrideHandsImg} className="w-full h-full object-cover" alt="Bride" />
                        </div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-brand-cream rounded-full z-0 blur-3xl opacity-50"></div>
                    </AnimatedSection>

                    <AnimatedSection delay="0.2s">
                        <span className="font-display font-bold text-brand-dark text-xl mb-2 block">Welcome to</span>
                        <h2 className="text-4xl md:text-5xl font-display font-bold text-brand-pink mb-6">Devotee Matrimony</h2>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                            Hare Krishna, Welcome to Devotee Matrimony: Matrimonial Services for Devotional Souls!
                        </h3>
                        <p className="text-gray-600 leading-relaxed mb-6 text-justify">
                            At Devotee Matrimony, we believe that love is a sacred journey guided by faith and shared values.
                            Our platform is dedicated to helping devotional individuals find meaningful relationships rooted in spirituality.
                            Whether you are seeking a life partner who shares your devotion, beliefs, and traditions, or simply wish to connect with like-minded souls.
                        </p>
                        <p className="text-gray-600 leading-relaxed mb-8 text-justify">
                            We understand that true companionship goes beyond the superficial, and our community is built on the principles of love, respect, and devotion.
                        </p>


                    </AnimatedSection>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-display font-bold text-brand-pink mb-4">How it works</h2>
                        <div className="h-1 w-24 bg-gradient-to-r from-brand-pink to-brand-purple mx-auto rounded-full"></div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 relative">
                        <StepCard
                            number="01"
                            title="Register"
                            description="Register yourself today with minimum required data."
                            icon={Users}
                        />
                        <div className="hidden md:block text-pink-400 animate-pulse pt-8">
                            <ArrowRight className="h-12 w-12" />
                        </div>
                        <StepCard
                            number="02"
                            title="Add Details"
                            description="Add your complete details i.e. Name, Place, Language etc."
                            icon={BookOpen}
                        />
                        <div className="hidden md:block text-pink-400 animate-pulse pt-8">
                            <ArrowRight className="h-12 w-12" />
                        </div>
                        <StepCard
                            number="03"
                            title="Preferences"
                            description="Set your partner preference to find your devotional partner."
                            icon={CheckCircle}
                        />
                        <div className="hidden md:block text-pink-400 animate-pulse pt-8">
                            <ArrowRight className="h-12 w-12" />
                        </div>
                        <StepCard
                            number="04"
                            title="Connect"
                            description="Connect with the profiles you liked the most."
                            icon={Heart}
                        />
                    </div>

                    <div className="text-center mt-16">
                        <Link to="/signup" className="inline-block px-10 py-4 bg-gradient-to-r from-pink-600 to-purple-700 text-white font-bold text-lg rounded-full shadow-lg shadow-pink-500/30 hover:shadow-xl hover:shadow-pink-500/50 hover:scale-[1.05] transition-all duration-300">
                            REGISTER FREE
                        </Link>
                    </div>
                </div>
            </section>

            {/* Why Choose Us - Gradient Background */}
            <section className="py-20 bg-gradient-to-r from-brand-pink to-brand-purple text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-display font-bold mb-4">Why Choose us?</h2>
                        <p className="text-pink-100 text-lg">
                            Join us to discover meaningful connections and a community that celebrates love and partnership
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <WhyCard
                            icon={Star}
                            title="Devotional Profiles"
                            description="Here You can easily find a devotional life partner for yourself."
                        />
                        <WhyCard
                            icon={Shield}
                            title="Budget Friendly"
                            description="For using 'Devotee Matrimony' services, we charges very reasonable and justifiable amount."
                        />
                        <WhyCard
                            icon={Heart}
                            title="Guided by Senior Devotees"
                            description="Our Platform is guided by senior devotees who are practicing devotional services from last so many decades."
                        />
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-20 bg-brand-cream">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="text-brand-purple font-semibold tracking-wide uppercase">Testimonials</span>
                        <h2 className="text-4xl font-display font-bold text-brand-pink mt-2">Love Shown By Our Members</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <TestimonialCard
                            text="It is the duty of the husband to see that his subordinate is being trained up in Krsna consciousness in this life."
                            name="Lecture on SB 1.16.10"
                            location="Los Angeles, Jan 7, 1974"
                            reference="Reference:"
                            image="https://images.unsplash.com/photo-1542596594-649edbc13630?q=80&w=200&auto=format&fit=crop"
                        />
                        <TestimonialCard
                            text="That is the duty of the husband. Husband must be very responsible to take care of the wife, and wife must be very chaste."
                            name="Morning Walk"
                            location="June 27, 1975, Los Angeles"
                            reference="Reference:"
                            image="https://images.unsplash.com/photo-1506956191951-7a88da4435e5?q=80&w=200&auto=format&fit=crop"
                        />
                        <TestimonialCard
                            text="If the husband is first class and the wife is chaste and faithful, then the home is heaven. This is the formula."
                            name="Lecture on SB 6.1.31"
                            location="San Francisco, July 16, 1975"
                            reference="Reference:"
                            image="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop"
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}
