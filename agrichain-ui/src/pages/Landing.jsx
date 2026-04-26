import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Web3Context } from '../context/Web3Context';
import { ArrowRight, ShieldCheck, Tractor, Globe } from 'lucide-react';

export default function Landing() {
  const { connectWallet } = useContext(Web3Context);
  const navigate = useNavigate();

  const handleEntry = async (role) => {
    await connectWallet(role);
    navigate('/app');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col min-h-screen">
      {/* Navigation */}
      <nav className="flex justify-between items-center mb-24">
        <div className="text-2xl font-black tracking-tighter">AGRI-CHAIN.</div>
        <div className="flex gap-4">
          <button onClick={() => handleEntry('farmer')} className="px-5 py-2 rounded-full border-2 border-zinc-900 font-semibold hover:bg-zinc-100 transition">Login as Farmer</button>
          <button onClick={() => handleEntry('customer')} className="px-5 py-2 rounded-full bg-zinc-900 text-white font-semibold hover:bg-zinc-800 transition">Login as Buyer</button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col items-center text-center">
        <h1 className="text-[5rem] md:text-[8rem] font-black leading-[0.9] tracking-tighter mb-8 max-w-5xl">
          THE FUTURE OF <br /> <span className="text-zinc-400">SUPPLY CHAINS.</span>
        </h1>
        <p className="text-xl md:text-2xl font-medium text-zinc-500 max-w-2xl mb-12">
          Direct from the soil to the consumer. Escrow-backed smart contracts ensuring trust, transparency, and fair compensation.
        </p>

        {/* Feature Grid (Bento Box style) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-12 text-left">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-200">
            <ShieldCheck size={40} className="mb-6 text-black" />
            <h3 className="text-2xl font-bold mb-3">Trustless Escrow</h3>
            <p className="text-zinc-500 font-medium">Funds are locked securely until delivery is confirmed by the buyer.</p>
          </div>
          <div className="bg-black text-white p-8 rounded-3xl shadow-sm">
            <Tractor size={40} className="mb-6 text-white" />
            <h3 className="text-2xl font-bold mb-3">Empowering Farmers</h3>
            <p className="text-zinc-400 font-medium">Bypass middlemen to capture the true value of your harvest.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-200">
            <Globe size={40} className="mb-6 text-black" />
            <h3 className="text-2xl font-bold mb-3">Immutable Origins</h3>
            <p className="text-zinc-500 font-medium">Every stage of transit is permanently verified on the blockchain.</p>
          </div>
        </div>
      </main>
    </div>
  );
}