import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Calendar, Truck, ShieldCheck, Check, Leaf } from 'lucide-react';
import './SubscriptionBoxModal.css';

interface Box {
  id: string;
  name: string;
  freq: string;
  price: number;
  img: string;
  desc: string;
  items: string;
}

interface SubscriptionBoxModalProps {
  box: Box;
  onClose: () => void;
  onSubscribe: (customBoxName: string, frequency: string, deliveryDay: string) => void;
}

export default function SubscriptionBoxModal({ box, onClose, onSubscribe }: SubscriptionBoxModalProps) {
  const [freq, setFreq] = useState('Weekly');
  const [deliveryDay, setDeliveryDay] = useState('Sunday');
  const [customItems, setCustomItems] = useState(() => {
    return box.items.split(',').map(item => ({
      name: item.trim(),
      included: true
    }));
  });

  const toggleItem = (idx: number) => {
    setCustomItems(prev => prev.map((item, i) => i === idx ? { ...item, included: !item.included } : item));
  };

  const activeItemsList = customItems.filter(i => i.included).map(i => i.name).join(', ');

  const handleConfirm = () => {
    if (customItems.filter(i => i.included).length === 0) {
      alert("Please keep at least one produce item in your box!");
      return;
    }
    const customName = `${box.name} [Customized: ${activeItemsList.substring(0, 45)}...]`;
    onSubscribe(customName, freq, deliveryDay);
  };

  return (
    <div className="sub-modal-overlay">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="sub-modal-card"
      >
        <div className="sub-modal-header">
          <div>
            <span className="eyebrow-text">FARM TO TABLE SUBSCRIPTION</span>
            <h3 className="sub-modal-title">Customize {box.name}</h3>
          </div>
          <button onClick={onClose} className="sub-modal-close">
            <X size={18} />
          </button>
        </div>

        <div className="sub-modal-body">
          <img src={box.img} alt={box.name} className="sub-modal-img" />
          <p className="sub-modal-desc">{box.desc}</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Frequency dropdown */}
            <div className="form-group">
              <label className="form-label">Delivery Interval</label>
              <select value={freq} onChange={e => setFreq(e.target.value)} className="select-input">
                <option value="Weekly">Every Week (Best Value!)</option>
                <option value="Bi-weekly">Every Two Weeks</option>
                <option value="Monthly">Once a Month</option>
              </select>
            </div>

            {/* Delivery Day Selector */}
            <div className="form-group">
              <label className="form-label">Preferred Delivery Day</label>
              <select value={deliveryDay} onChange={e => setDeliveryDay(e.target.value)} className="select-input">
                <option value="Sunday">Sunday Morning</option>
                <option value="Wednesday">Wednesday Afternoon</option>
                <option value="Friday">Friday Morning</option>
              </select>
            </div>
          </div>

          {/* Customize Contents checklist */}
          <div className="customize-contents-section">
            <label className="form-label">Box Contents Checklist</label>
            <p className="section-help">Swap or uncheck items you don't need this cycle.</p>
            <div className="contents-checklist">
              {customItems.map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => toggleItem(idx)}
                  className={`content-item-card ${item.included ? 'included' : ''}`}
                >
                  <div className="checklist-checkbox">
                    {item.included && <Check size={12} color="white" />}
                  </div>
                  <span className="item-name" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Leaf size={14} /> {item.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Trust assurances */}
          <div className="trust-assurances">
            <div className="assurance-card">
              <Truck size={14} />
              <span>Free Delivery on all intervals</span>
            </div>
            <div className="assurance-card">
              <ShieldCheck size={14} />
              <span>Cancel or pause subscription anytime</span>
            </div>
          </div>
        </div>

        <div className="sub-modal-footer">
          <div className="price-box">
            <span className="price-lbl">Cycle Cost</span>
            <strong className="price-val">₹{box.price}</strong>
          </div>
          <button onClick={handleConfirm} className="confirm-subscription-btn">
            <Calendar size={16} />
            <span>Subscribe Now</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
