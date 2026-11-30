from typing import List, Dict, Any


def format_product_list(products: List[Dict[str, Any]]) -> str:
    """Format products from either the mock catalog or Supabase for the chat prompt."""
    if not products:
        return "No products found matching the criteria."
    lines = []
    for product in products:
        organic_badge = " [Organic]" if product.get("organic") else ""
        unit = product.get("unit") or product.get("unit_type") or "unit"
        farmer = product.get("farmer") or product.get("farm_name") or "Farm2U grower"
        lines.append(
            f"- [ID: {product.get('id')}] **{product.get('name', 'Farm product')}**{organic_badge} "
            f"- Price: ₹{product.get('price', '—')} per {unit}, Seller: {farmer}, Rating: ★{product.get('rating', 0)}"
        )
    return "\n".join(lines)


def format_farm_list(farms: List[Dict[str, Any]]) -> str:
    """Format farms from either the mock catalog or Supabase for the chat prompt."""
    if not farms:
        return "No farms found matching the query."
    lines = []
    for farm in farms:
        name = farm.get("name") or farm.get("farm_name") or "Farm2U grower"
        location = farm.get("location") or farm.get("farm_location") or "Location not listed"
        specialty = farm.get("specialty") or "Fresh local produce"
        organic_badge = " [Organic Certified]" if farm.get("organic") else ""
        lines.append(
            f"- **{name}**{organic_badge} - Location: {location}, "
            f"Specialty: {specialty}, Rating: ★{farm.get('rating', 0)}"
        )
    return "\n".join(lines)
