export const GEMINI_TOOLS = [
  {
    function_declarations: [
      {
        name: "trackOrder",
        description: "Fetch status, current tracking location, and ETA of a specific customer order by ID.",
        parameters: {
          type: "OBJECT",
          properties: {
            orderId: { type: "STRING", description: "The unique order ID, e.g. '123' or '1025'" }
          },
          required: ["orderId"]
        }
      },
      {
        name: "cancelOrder",
        description: "Cancel a customer's active order before it gets dispatched. Returns success/failure status.",
        parameters: {
          type: "OBJECT",
          properties: {
            orderId: { type: "STRING", description: "The unique order ID to cancel." }
          },
          required: ["orderId"]
        }
      },
      {
        name: "recommendProducts",
        description: "Recommend fresh farm products from the catalog. Can filter by category or text keyword.",
        parameters: {
          type: "OBJECT",
          properties: {
            category: { type: "STRING", description: "Category filter (e.g. 'vegetables', 'fruits', 'dairy')" },
            searchQuery: { type: "STRING", description: "Product name search keyword (e.g. 'strawberry', 'tomato')" }
          }
        }
      },
      {
        name: "getMandiPrices",
        description: "Check live daily wholesale Mandi prices for a vegetable/fruit in a specific Indian city.",
        parameters: {
          type: "OBJECT",
          properties: {
            city: { type: "STRING", description: "Indian city name (e.g. 'Local area', 'Local area', 'Local area', 'Delhi')" },
            vegetable: { type: "STRING", description: "Name of the crop/vegetable (e.g. 'Onion', 'Tomato')" }
          },
          required: ["city"]
        }
      },
      {
        name: "addToCart",
        description: "Add a specific farm product directly to the customer's shopping cart.",
        parameters: {
          type: "OBJECT",
          properties: {
            productId: { type: "INTEGER", description: "The ID of the product or farm card to add." },
            quantity: { type: "INTEGER", description: "Number of units to add (default is 1)." }
          },
          required: ["productId"]
        }
      }
    ]
  }
];

export async function executeTool(
  name: string,
  args: any,
  callbacks: {
    trackOrder: (id: string) => string;
    cancelOrder: (id: string) => string;
    recommendProducts: (cat?: string, query?: string) => string;
    getMandiPrices: (city: string, veg?: string) => string;
    addToCart: (id: number, qty: number) => string;
    handoffToFarmer: (farmerId: number) => string;
  }
): Promise<any> {
  console.log(`Executing tool: ${name} with args:`, args);
  try {
    switch (name) {
      case 'trackOrder':
        return { status: "success", response: callbacks.trackOrder(args.orderId) };
      case 'cancelOrder':
        return { status: "success", response: callbacks.cancelOrder(args.orderId) };
      case 'recommendProducts':
        return { status: "success", response: callbacks.recommendProducts(args.category, args.searchQuery) };
      case 'getMandiPrices':
        return { status: "success", response: callbacks.getMandiPrices(args.city, args.vegetable) };
      case 'addToCart':
        const qty = args.quantity || 1;
        return { status: "success", response: callbacks.addToCart(Number(args.productId), qty) };
      case 'handoffToFarmer':
        return { status: "success", response: callbacks.handoffToFarmer(Number(args.farmerId)) };
      default:
        return { error: `Function ${name} not found.` };
    }
  } catch (err: any) {
    return { error: err.message || err };
  }
}
