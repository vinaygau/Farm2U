import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ShoppingCart, Check, Utensils } from 'lucide-react';
import './RecipeModal.css';

interface Ingredient {
  id: number;
  name: string;
  price: number;
  unit: string;
  farm: string;
}

interface Recipe {
  id: string;
  name: string;
  time: string;
  difficulty: string;
  img: string;
  desc: string;
  ingredients: Ingredient[];
}

interface RecipeModalProps {
  recipe: Recipe;
  onClose: () => void;
  onAddIngredients: (selectedIngs: Ingredient[]) => void;
}

export default function RecipeModal({ recipe, onClose, onAddIngredients }: RecipeModalProps) {
  // Track which ingredients are selected (default all true)
  const [selectedMap, setSelectedMap] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    recipe.ingredients.forEach(ing => {
      initial[ing.id] = true;
    });
    return initial;
  });

  const toggleIngredient = (id: number) => {
    setSelectedMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const selectedIngredients = recipe.ingredients.filter(ing => selectedMap[ing.id]);
  const totalCost = selectedIngredients.reduce((s, i) => s + i.price, 0);

  const handleAdd = () => {
    if (selectedIngredients.length === 0) {
      alert("Please select at least one ingredient to add!");
      return;
    }
    onAddIngredients(selectedIngredients);
  };

  return (
    <div className="recipe-modal-overlay">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="recipe-modal-card"
      >
        <div className="recipe-modal-header">
          <div>
            <span className="eyebrow-text">RECIPE KIT CUSTOMIZER</span>
            <h3 className="recipe-modal-title">{recipe.name}</h3>
          </div>
          <button onClick={onClose} className="recipe-modal-close">
            <X size={18} />
          </button>
        </div>

        <div className="recipe-modal-body">
          <img src={recipe.img} alt={recipe.name} className="recipe-modal-img" />
          <p className="recipe-modal-desc">{recipe.desc}</p>

          <div className="ingredients-selection-section">
            <h4 className="section-subtitle">Select Ingredients to Purchase</h4>
            <p className="section-help-text">Uncheck ingredients you already have at home to save cost.</p>
            
            <div className="ingredients-list">
              {recipe.ingredients.map(ing => {
                const isSelected = selectedMap[ing.id];
                return (
                  <div 
                    key={ing.id} 
                    onClick={() => toggleIngredient(ing.id)}
                    className={`ingredient-select-card ${isSelected ? 'selected' : ''}`}
                  >
                    <div className="checkbox-holder">
                      {isSelected && <Check size={12} color="white" />}
                    </div>
                    <div className="ingredient-info">
                      <strong className="ing-name" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Utensils size={14} /> {ing.name}</strong>
                      <span className="ing-farm">From {ing.farm}</span>
                    </div>
                    <div className="ingredient-price-info">
                      <span className="ing-unit">{ing.unit}</span>
                      <strong className="ing-price">₹{ing.price}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="recipe-modal-footer">
          <div className="total-cost-box">
            <span className="total-label">Basket Value ({selectedIngredients.length} items)</span>
            <strong className="total-value">₹{totalCost}</strong>
          </div>
          <button onClick={handleAdd} className="add-recipe-kit-btn">
            <ShoppingCart size={16} />
            <span>Add Selected to Basket</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
