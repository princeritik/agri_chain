import { useContext, useEffect, useState } from 'react';
import { Web3Context } from '../context/Web3Context';
import { ethers } from 'ethers';

export default function DashboardRouter() {
  const { account, contract, role } = useContext(Web3Context);
  const [crops, setCrops] = useState([]);

  // Fetch all crops dynamically from the blockchain
  const loadCrops = async () => {
    if (!contract) return;
    try {
      const count = await contract.cropCount();
      const loadedCrops = [];
      for (let i = 1; i <= Number(count); i++) {
        const crop = await contract.crops(i);
        loadedCrops.push({
          id: Number(crop.id),
          name: crop.name,
          origin: crop.originLocation,
          price: ethers.formatEther(crop.price), // Convert back to ETH for display
          quantity: Number(crop.quantityKG),
          farmer: crop.farmer,
          customer: crop.customer,
          state: Number(crop.state) // 0: Listed, 1: Sold, 2: Shipped, 3: Received
        });
      }
      setCrops(loadedCrops);
    } catch (error) {
      console.error("Error loading crops:", error);
    }
  };

  useEffect(() => {
    loadCrops();
  }, [contract]);

  if (!account) return <div className="p-10 text-center text-xl font-bold">Please connect your wallet from the home page.</div>;

  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <header className="flex justify-between items-center mb-12 bg-white p-6 rounded-2xl shadow-sm border border-zinc-200">
        <div>
          <h2 className="text-3xl font-black">{role === 'farmer' ? 'Farm Operations' : 'Marketplace'}</h2>
          <p className="text-zinc-500 text-sm font-mono mt-1">Connected: {account}</p>
        </div>
        <div className="bg-black text-white px-4 py-2 rounded-full font-bold text-sm uppercase tracking-wider">
          {role} Mode
        </div>
      </header>

      {role === 'farmer' ? (
        <FarmerView crops={crops} contract={contract} reload={loadCrops} account={account} />
      ) : (
        <CustomerView crops={crops} contract={contract} reload={loadCrops} />
      )}
    </div>
  );
}

// --- SUB-COMPONENTS FOR DASHBOARDS ---

function FarmerView({ crops, contract, reload, account }) {
  const [form, setForm] = useState({ name: '', origin: '', price: '', qty: '' });

  const listCrop = async () => {
    const tx = await contract.listCrop(form.name, form.origin, ethers.parseEther(form.price), form.qty);
    await tx.wait();
    reload();
  };

  const shipCrop = async (id) => {
    const tx = await contract.shipCrop(id);
    await tx.wait();
    reload();
  };

  const myCrops = crops.filter(c => c.farmer.toLowerCase() === account.toLowerCase());

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-zinc-200 h-fit">
        <h3 className="text-xl font-bold mb-4">List New Harvest</h3>
        <div className="space-y-4">
          <input className="w-full bg-zinc-100 p-3 rounded-xl outline-none" placeholder="Crop Name" onChange={e => setForm({...form, name: e.target.value})} />
          <input className="w-full bg-zinc-100 p-3 rounded-xl outline-none" placeholder="Origin" onChange={e => setForm({...form, origin: e.target.value})} />
          <input className="w-full bg-zinc-100 p-3 rounded-xl outline-none" placeholder="Price (ETH)" type="number" onChange={e => setForm({...form, price: e.target.value})} />
          <input className="w-full bg-zinc-100 p-3 rounded-xl outline-none" placeholder="Quantity (KG)" type="number" onChange={e => setForm({...form, qty: e.target.value})} />
          <button onClick={listCrop} className="w-full bg-black text-white font-bold py-3 rounded-xl hover:bg-zinc-800 transition">List on Blockchain</button>
        </div>
      </div>

      <div className="md:col-span-2 space-y-4">
        <h3 className="text-xl font-bold">My Active Listings</h3>
        {myCrops.length === 0 && <p className="text-zinc-500">No crops listed yet.</p>}
        {myCrops.map(crop => (
          <div key={crop.id} className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-lg">{crop.name} <span className="text-sm font-normal text-zinc-400">#{crop.id}</span></h4>
              <p className="text-sm text-zinc-500">{crop.quantity}kg • {crop.price} ETH</p>
            </div>
            <div>
              {crop.state === 0 && <span className="bg-zinc-100 text-zinc-600 px-4 py-2 rounded-lg text-sm font-bold">Awaiting Buyer</span>}
              {crop.state === 1 && <button onClick={() => shipCrop(crop.id)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700">Ship Now</button>}
              {crop.state === 2 && <span className="bg-orange-100 text-orange-600 px-4 py-2 rounded-lg text-sm font-bold">In Transit</span>}
              {crop.state === 3 && <span className="bg-green-100 text-green-600 px-4 py-2 rounded-lg text-sm font-bold">Delivered & Paid</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CustomerView({ crops, contract, reload }) {
  const buyCrop = async (id, price) => {
    const tx = await contract.buyCrop(id, { value: ethers.parseEther(price) });
    await tx.wait();
    reload();
  };

  const receiveCrop = async (id) => {
    const tx = await contract.receiveCrop(id);
    await tx.wait();
    reload();
  };

  const availableCrops = crops.filter(c => c.state === 0);
  const myPurchases = crops.filter(c => c.state > 0 && c.customer.toLowerCase() === contract.runner.address.toLowerCase());

  return (
    <div className="space-y-12">
      <div>
        <h3 className="text-2xl font-bold mb-6">Marketplace</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {availableCrops.map(crop => (
            <div key={crop.id} className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-200 flex flex-col justify-between">
              <div className="mb-6">
                <h4 className="font-black text-2xl mb-1">{crop.name}</h4>
                <p className="text-sm text-zinc-500 font-mono mb-4">Origin: {crop.origin}</p>
                <div className="flex gap-2 mb-2">
                  <span className="bg-zinc-100 px-3 py-1 rounded-md text-sm font-bold">{crop.quantity} KG</span>
                  <span className="bg-zinc-100 px-3 py-1 rounded-md text-sm font-bold">{crop.price} ETH</span>
                </div>
              </div>
              <button onClick={() => buyCrop(crop.id, crop.price)} className="w-full bg-black text-white font-bold py-3 rounded-xl hover:bg-zinc-800 transition">Purchase & Escrow</button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold mb-6">My Deliveries</h3>
        <div className="space-y-4">
          {myPurchases.map(crop => (
            <div key={crop.id} className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-lg">{crop.name}</h4>
                <p className="text-sm text-zinc-500">{crop.price} ETH Escrowed</p>
              </div>
              <div>
                {crop.state === 1 && <span className="text-zinc-500 text-sm font-bold">Farmer Processing...</span>}
                {crop.state === 2 && <button onClick={() => receiveCrop(crop.id)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-700">Confirm Delivery</button>}
                {crop.state === 3 && <span className="text-green-600 font-bold text-sm">Receipt Confirmed</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}