"""
Database Seeder — Populates MongoDB with all menu items, table spots, reviews, and mock bookings.

Run with:
    python seed.py
"""

import asyncio
import os
from pathlib import Path
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
import bcrypt

load_dotenv(Path(__file__).resolve().parent / ".env")

def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')


MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "fruitrestaurant")

TODAY_STRING = datetime.now().strftime("%Y-%m-%d")


# ═══════════════════════════════════════════════
#  MENU ITEMS (47 items, 6 categories)
# ═══════════════════════════════════════════════

MENU_ITEMS = [
    # ── BREAKFAST ──
    {
        "id": "b1", "name": "Avocado Toast",
        "description": "Creamy avocado spread over perfectly toasted sourdough bread, blended with fresh coriander, onions, green chili, and seasonal fresh fruit cuts.",
        "price": 320, "category": "breakfast",
        "tags": ["Fresh", "Botanical", "Best Seller"],
        "image": "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 380, "allergens": ["Gluten"]
    },
    {
        "id": "b2", "name": "Fluffy Scrambled Egg",
        "description": "Soft, creamy farm eggs gently whisked and cooked to an ethereal light texture. Served with warm organic herbs and garlic toast elements.",
        "price": 200, "category": "breakfast",
        "tags": ["High Protein", "Classic"],
        "image": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 340, "allergens": ["Eggs", "Dairy", "Gluten"]
    },
    {
        "id": "b3", "name": "French Toast",
        "description": "Crafted brioche slices soaked in a lightly sweetened bourbon-vanilla bean custard, grilled golden and dusted with organic cinnamon.",
        "price": 160, "category": "breakfast",
        "tags": ["Sweet Selection"],
        "image": "https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 450, "allergens": ["Wheat", "Gluten", "Eggs", "Dairy"]
    },
    {
        "id": "b4", "name": "Pancakes",
        "description": "Light, airy organic wheat hotcakes stacked and served warm with a melting dollop of whipped sweet butter and organic honey.",
        "price": 220, "category": "breakfast",
        "tags": ["Aesthetic Stack"],
        "image": "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 410, "allergens": ["Gluten", "Dairy"]
    },
    {
        "id": "b5", "name": "Pancake Tacos",
        "description": "Playful soft mini pancakes folded into tacos, generously packed with whipped fresh cream, local organic berries, and kiwi wands.",
        "price": 290, "category": "breakfast",
        "tags": ["Creative Cuisine", "Signature"],
        "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 520, "allergens": ["Dairy", "Gluten", "Eggs"]
    },
    {
        "id": "b6", "name": "Spanish Omelette with Fruit Salsa",
        "description": "Traditional heavy potato-and-herb folded omelette, dynamically balanced with a side topping of cooling, zesty tropical fruit tomato salsa.",
        "price": 280, "category": "breakfast",
        "tags": ["Zesty Blend"],
        "image": "https://images.unsplash.com/photo-1494597564530-871f2b93ac55?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 420, "allergens": ["Eggs"]
    },
    {
        "id": "b7", "name": "Oats Fruit Porridge with Honey",
        "description": "Healthy slow-poached steel-cut organic oats porridge, beautifully decorated with sliced apples, glazed bananas, and raw forest weed honey.",
        "price": 190, "category": "breakfast",
        "tags": ["Healthy", "Nutritious"],
        "image": "https://images.unsplash.com/photo-1517686469429-8faf88b9f7ad?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 310, "allergens": ["None"]
    },
    {
        "id": "b8", "name": "Red Shakshuka",
        "description": "Farm-fresh eggs poached live in a bubbling, smoky tomato-sweet bell pepper ragout, loaded with fresh cilantro and toasted sourdough spears.",
        "price": 220, "category": "breakfast",
        "tags": ["Spicy", "Warm Accent"],
        "image": "https://images.unsplash.com/photo-1590412200988-a436bb7050a4?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 370, "allergens": ["Eggs", "Gluten"]
    },

    # ── STARTERS ──
    {
        "id": "s1", "name": "Banana Fritters with Chilli Honey Dip",
        "description": "Traditional ripe Kerala bananas double batter-fried to an intense crunchy shell, served with our signature sweet-and-spicy honey pool infusion.",
        "price": 140, "category": "starters",
        "tags": ["Sweet & Spicy", "Local Favorite"],
        "image": "https://images.unsplash.com/photo-1566847438217-76e82d383f84?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 130, "allergens": ["Gluten"]
    },
    {
        "id": "s2", "name": "Mac & Cheese Balls",
        "description": "Creamy, vintage cheddar elbow macaroni tightly rolled with mozzarella, flash fried with a panko coating onto a warm, spicy napoli tomato pool base.",
        "price": 180, "category": "starters",
        "tags": ["Indulgent", "Cheese Cap"],
        "image": "https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 140, "allergens": ["Dairy", "Gluten"]
    },
    {
        "id": "s3", "name": "Honey-Lime Grilled Pineapple Skewers with Tropical Slaw",
        "description": "Premium fresh pineapple stakes glazed in dynamic honey-lime essence, fire-grilled for a sweet smoke skin. Paired with cold crisp cabbage apple slaw.",
        "price": 130, "category": "starters",
        "tags": ["Glazed", "Gluten-Free"],
        "image": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 150, "allergens": ["None"]
    },
    {
        "id": "s4", "name": "Watermelon - Feta - Mint Salad",
        "description": "Cold, juicy premium watermelon prisms tossed lightly with crushed local spearmint, organic olive oil, and premium crumbled white feta curd.",
        "price": 280, "category": "starters",
        "tags": ["Aromatic", "Summer Classic"],
        "image": "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 160, "allergens": ["Dairy"]
    },
    {
        "id": "s5", "name": "Crispy Pineapple Rings",
        "description": "Plump premium pineapple discs coated in an airy, crispy craft batter, layered with crunchy spiced breadcrumbs. Extremely addictive.",
        "price": 220, "category": "starters",
        "tags": ["Crispy Crust"],
        "image": "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 170, "allergens": ["Gluten"]
    },
    {
        "id": "s6", "name": "Georgian Khinkali - Fruits",
        "description": "Premium hand-folded Georgian-style twisted dumplings, stuffed to bursting with sweet, slow-poached orchard apples, berries, and cardamom nectar.",
        "price": 220, "category": "starters",
        "tags": ["Exquisite", "Aesthetic Selection"],
        "image": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 180, "allergens": ["Gluten"]
    },
    {
        "id": "s7", "name": "Quesadilla - Paneer",
        "description": "Soft folded flour tortilla toasted till charred, loaded with dry spiced artisan paneer cubes, chopped cilantro, and melted premium milk mozzarella.",
        "price": 250, "category": "starters",
        "tags": ["Savory", "Warm Cheese"],
        "image": "https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 190, "allergens": ["Dairy", "Gluten"]
    },
    {
        "id": "s8", "name": "Fruit Bruschetta",
        "description": "Grilled country sourdough spears, gently spread with organic cottage cheese whip, topped with a mosaic of sweet grapes, kiwi, and strawberry honey reduction.",
        "price": 370, "category": "starters",
        "tags": ["Sophisticated", "Fruit Art"],
        "image": "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 200, "allergens": ["Dairy", "Gluten"]
    },

    # ── MAINS ──
    {
        "id": "m1", "name": "French Onion Soup",
        "description": "Classical, 6-hour caramelized local sweet onions simmered in full vegetable reduction, crowned with an artisan baguette slice and melted gruyère.",
        "price": 180, "category": "mains",
        "tags": ["Warming", "Slow Braised"],
        "image": "https://images.unsplash.com/photo-1547592165-e1d17fed6005?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 320, "allergens": ["Dairy", "Gluten"]
    },
    {
        "id": "m2", "name": "Manchow Soup - Veg",
        "description": "Spicy, dark, soy-infused garlic and scallion broth packed with micro-chopped garden vegetables, ginger, and paired with intensely crunchy fried noodles.",
        "price": 180, "category": "mains",
        "tags": ["Indo-Chinese", "Iconic"],
        "image": "https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 340, "allergens": ["Gluten"]
    },
    {
        "id": "m3", "name": "Grilled Paneer with Avocado Mango Salsa",
        "description": "Thick marinated artisan paneer blocks grid-grilled with sweet red chili rub. Accompanied by a fresh, cooling salsa of cubed avocados, ripe mangoes, and mint.",
        "price": 350, "category": "mains",
        "tags": ["Best Seller", "Zesty", "Gluten-Free"],
        "image": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 360, "allergens": ["Dairy"]
    },
    {
        "id": "m4", "name": "Veg + Mushroom Sizzler",
        "description": "A roaring hot cast-iron platter loaded with slow-roasted button mushrooms, broccoli, baby corn, glazed carrots, seasoned rice, and signature pepper jus.",
        "price": 360, "category": "mains",
        "tags": ["Sizzling Platter"],
        "image": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 380, "allergens": ["None"]
    },
    {
        "id": "m5", "name": "Chilli Paneer Chinese Sizzler",
        "description": "Crispy batter-tossed cottage cheese stir-fried in a rich dark soy, ginger, celery green chili reduction, presented over a volcanic smoking cabbage layer.",
        "price": 400, "category": "mains",
        "tags": ["Bold Spices", "Interactive"],
        "image": "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 400, "allergens": ["Dairy", "Gluten"]
    },
    {
        "id": "m6", "name": "Pineapple Fried Rice",
        "description": "Premium basmati rice stir-fried in our wok with high-heat cashew butter, sweet pineapple rings, shredded green bell peppers, and scallions.",
        "price": 180, "category": "mains",
        "tags": ["Sweet & Savory", "Fruit Infusion"],
        "image": "https://images.unsplash.com/photo-1603133872878-685f588c7915?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 420, "allergens": ["Nuts"]
    },
    {
        "id": "m7", "name": "Mushroom Fried Rice",
        "description": "Aromatic long-grain rice tossed in a traditional heavy cast wok with sautéed earthy button mushrooms, rich dark soy, and toasted sesame droplets.",
        "price": 200, "category": "mains",
        "tags": ["Organic Earthy"],
        "image": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 440, "allergens": ["None"]
    },
    {
        "id": "m8", "name": "Fruitrestaurant Tropical Pasta",
        "description": "Al dente Italian penne tossed in an absolute rich coconut-cream white wine emulsion, finished with fresh mango coulis, toasted pine nuts, and garden parsley.",
        "price": 320, "category": "mains",
        "tags": ["Tropical Dream", "Avant-Garde"],
        "image": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 460, "allergens": ["Gluten", "Nuts", "Dairy"]
    },
    {
        "id": "m9", "name": "Pineapple Chopsuey",
        "description": "Birdnest of intensely crispy golden noodles topped with a steaming thick sweet-and-sour glaze containing caramelized pineapples and baby bell peppers.",
        "price": 350, "category": "mains",
        "tags": ["Crunchy Texture"],
        "image": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 480, "allergens": ["Gluten"]
    },

    # ── JUICES ──
    {
        "id": "j1", "name": "Watermelon Fresh Juice",
        "description": "100% freshly cold-squeezed watermelon rubies, lightly filtered over crushed ice block. Refinement in hydration.",
        "price": 70, "category": "juices",
        "tags": ["Hydrating", "Vegan", "Classic"],
        "image": "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 58, "allergens": ["None"]
    },
    {
        "id": "j2", "name": "Dragon Fruit Fresh Juice",
        "description": "Vibrant purple-pink pitaya flesh freshly extracted with a hint of natural sweet lime. Absolute luxury in color.",
        "price": 120, "category": "juices",
        "tags": ["Antioxidant", "Exotic"],
        "image": "https://images.unsplash.com/photo-1513530534585-c7b1394c6d51?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 66, "allergens": ["None"]
    },
    {
        "id": "j3", "name": "Pomegranate Fresh Juice",
        "description": "Squeezed carefully under hand press to avoid crushing bitter seeds. Deep crimson juice, incredibly sweet & tart.",
        "price": 210, "category": "juices",
        "tags": ["Iron Booster", "Pure Extract"],
        "image": "https://images.unsplash.com/photo-1618897996318-5a901fa6ca71?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 74, "allergens": ["None"]
    },
    {
        "id": "j4", "name": "Apple Carrot Healthy Juice",
        "description": "Cold-pressed organic Himalayan red apples blended beautifully with carrots. Sweet, earthy, and packed with beta-carotene.",
        "price": 168, "category": "juices",
        "tags": ["Immunity", "Cold Pressed"],
        "image": "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 82, "allergens": ["None"]
    },
    {
        "id": "j5", "name": "Beetroot Apple Healthy Juice",
        "description": "Rich deep-purple cold extract made from sweet garden beets and crisp Granny Smith apples. Highly energizing.",
        "price": 180, "category": "juices",
        "tags": ["Stamina Boost", "Root Blend"],
        "image": "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 90, "allergens": ["None"]
    },
    {
        "id": "j6", "name": "Ginger Beetroot Carrot Apple Juice",
        "description": "Wellness power elixir fusing zesty, warming organic ginger root, deep sweet beets, farm carrots, and refreshing red apples.",
        "price": 192, "category": "juices",
        "tags": ["Master Elixir", "Signature"],
        "image": "https://images.unsplash.com/photo-1513530534585-c7b1394c6d51?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 98, "allergens": ["None"]
    },
    {
        "id": "j7", "name": "Mint Lime Sparkle",
        "description": "A traditional cool shaker composed of organic local green spearmint, zesty key limes, filtered ice, and wildflower honey droplets.",
        "price": 50, "category": "juices",
        "tags": ["Cooler", "Botanical Refresh"],
        "image": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 106, "allergens": ["None"]
    },
    {
        "id": "j8", "name": "Grape Lime Shaker",
        "description": "Freshly pulverized Kanthalloor dark seedless grapes blended seamlessly with cold freshly squeezed lime juice.",
        "price": 50, "category": "juices",
        "tags": ["Zesty Grapes"],
        "image": "https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 114, "allergens": ["None"]
    },

    # ── BEVERAGES ──
    {
        "id": "bv1", "name": "Lotus Biscoff Shake",
        "description": "Rich, thick dairy cream ice cream blended smooth with caramel sauce, imported sweet Belgian Biscoff cookies, and biscuit dust.",
        "price": 160, "category": "beverages",
        "tags": ["Rich Treat", "Best Seller"],
        "image": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 155, "allergens": ["Dairy", "Gluten"]
    },
    {
        "id": "bv2", "name": "Royal Avil Milk",
        "description": "An authentic legendary Kerala-style curation. Layers of sweet, mashed organic Mysore bananas, crisp roasted rice flakes (avil), roasted peanuts, and cold cashew milk.",
        "price": 240, "category": "beverages",
        "tags": ["Kerala Heritage", "Must Try"],
        "image": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 170, "allergens": ["Nuts", "Dairy"]
    },
    {
        "id": "bv3", "name": "Tender Coconut Avil Milk",
        "description": "Authentic avil milk with layers of fresh bananarama base and crunchy crisp cornflakes, topped with soft, scoopable Kerala tender coconut jelly ribbons.",
        "price": 216, "category": "beverages",
        "tags": ["Indulgent Heritage"],
        "image": "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 185, "allergens": ["Dairy"]
    },
    {
        "id": "bv4", "name": "Strawberry Blue Mojito",
        "description": "Cold botanical mocktail blending crushed organic strawberries, spearmint leaves, sparkling club soda, and beautiful blue curaçao wash.",
        "price": 120, "category": "beverages",
        "tags": ["Summer Vibe", "Cooler"],
        "image": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 200, "allergens": ["None"]
    },
    {
        "id": "bv5", "name": "Honey Apple Mojito",
        "description": "Organic sweet cider apple matchsticks muddled with local wild comb honey, fresh mint garden leaves, and crisp sparkling spring water.",
        "price": 120, "category": "beverages",
        "tags": ["Spearmint Apple"],
        "image": "https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 215, "allergens": ["None"]
    },
    {
        "id": "bv6", "name": "Kulfi Falooda",
        "description": "House-frozen rich cardamom-saffron kulfi segments combined with sweet thin translucent vermicelli, basil seeds (sabja), and rose essence.",
        "price": 300, "category": "beverages",
        "tags": ["Rich Dessert", "Tradition"],
        "image": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 230, "allergens": ["Dairy"]
    },
    {
        "id": "bv7", "name": "Our Special Falooda",
        "description": "Crafted multi-colored tower overflowing with mixed fresh fruits, dynamic dry fruits, cooling ice cream, and delicate rose syrup layering.",
        "price": 300, "category": "beverages",
        "tags": ["House Masterpiece"],
        "image": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 245, "allergens": ["Dairy", "Nuts"]
    },
    {
        "id": "bv8", "name": "Iced Salted Caramel Latte",
        "description": "Double ristretto espresso poured over ice blocks and creamy organic farm milk, swirled heavily with salted burnt sugar caramel sauce.",
        "price": 150, "category": "beverages",
        "tags": ["Signature Espresso"],
        "image": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 260, "allergens": ["Dairy"]
    },

    # ── DESSERTS ──
    {
        "id": "d1", "name": "Red Velvet Cotton Candy Sundae",
        "description": "Decadent pieces of red velvet moist sponge cake layered with sweet spun cotton candy extract and rich vanilla bean ice cream towers.",
        "price": 288, "category": "desserts",
        "tags": ["Sweet Masterpiece", "Instagrammable"],
        "image": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 200, "allergens": ["Dairy", "Gluten", "Eggs"]
    },
    {
        "id": "d2", "name": "Blueberry Mash Sundae",
        "description": "Intense slow-cooked organic blueberry compote, hand mashed and poured warm over double-churned vanilla cream mountain. Divine contrast.",
        "price": 264, "category": "desserts",
        "tags": ["Berry Rich"],
        "image": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 220, "allergens": ["Dairy"]
    },
    {
        "id": "d3", "name": "Creamy Fruit Salad",
        "description": "Elegant local orchard fruits — sweet pineapple, red apples, papayas, and grapes — folded delicately in heavily whipped sweet vanilla farm cream.",
        "price": 180, "category": "desserts",
        "tags": ["Traditional Favorite"],
        "image": "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 240, "allergens": ["Dairy"]
    },
    {
        "id": "d4", "name": "Fruit Salad with Ice Cream (Mango)",
        "description": "Glazed freshly-cut mango cubes, oranges, and apples, capped with a giant scoop of single-origin Alphonso Mango artisan ice cream.",
        "price": 170, "category": "desserts",
        "tags": ["Mango Lovers"],
        "image": "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 260, "allergens": ["Dairy"]
    },
    {
        "id": "d5", "name": "Fruit Salad with Ice Cream (Butterscotch)",
        "description": "Crisp apple, grape, and pear slivers bathed in honey nectar, topped with premium butterscotch ice cream and dark caramelized cashew dust.",
        "price": 170, "category": "desserts",
        "tags": ["Sweet Crunch", "Nutty Accent"],
        "image": "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 280, "allergens": ["Dairy", "Nuts"]
    },
    {
        "id": "d6", "name": "Fruitrestaurant Pudding",
        "description": "Rich, velvet smooth organic baked custard infused to its core with sweet roasted tropical fruit extracts, topped with gold leaf.",
        "price": 220, "category": "desserts",
        "tags": ["Silky Smooth", "Signature"],
        "image": "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&q=80&w=600",
        "signature": True, "calories": 300, "allergens": ["Dairy", "Eggs"]
    },
    {
        "id": "d7", "name": "Tender Coconut Pudding",
        "description": "Extremely silky and comforting, crafted directly from premium Kerala tender coconut milk water and soft flesh ribbons.",
        "price": 120, "category": "desserts",
        "tags": ["Local Soul", "Light Dessert"],
        "image": "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&q=80&w=600",
        "signature": False, "calories": 320, "allergens": ["None"]
    },
]


# ═══════════════════════════════════════════════
#  TABLE SPOTS (15 tables)
# ═══════════════════════════════════════════════

TABLE_SPOTS = [
    {"id": "t1", "name": "The Sunlit Window Nook", "capacity": 2, "location": "window", "x": 20, "y": 15,
     "description": "A charming marble high-top directly facing the main dynamic avenue. Bathed in glorious natural morning light."},
    {"id": "t2", "name": "Greenhouse Willow No. 1", "capacity": 4, "location": "garden", "x": 20, "y": 32,
     "description": "Centrally placed inside our inner glazed glass conservatory, surrounded by vertical fern walls and hanging ivy."},
    {"id": "t3", "name": "The Hearthside Circular Booth", "capacity": 4, "location": "lounge", "x": 20, "y": 49,
     "description": "An upholstered luxurious deep-green circular booth facing our warm combustion plaster hearth."},
    {"id": "t4", "name": "The Mohair Velvet Sofa", "capacity": 6, "location": "lounge", "x": 20, "y": 66,
     "description": "Unbelievably soft low-seating living chamber. Surrounded by shelves of literature, marble accents, and low organic lighting."},
    {"id": "t5", "name": "The Secret Terracotta Terrace", "capacity": 2, "location": "garden", "x": 20, "y": 83,
     "description": "Tucked away on our outdoor heated wooden deck behind full terracotta pots of dwarf olive trees."},
    {"id": "t11", "name": "The Herbarium Trellis", "capacity": 2, "location": "garden", "x": 50, "y": 15,
     "description": "Flanked by fragrant lavender boxes, resting underneath a timber overhead trellis."},
    {"id": "t12", "name": "The Moss-Wall Banquette", "capacity": 4, "location": "garden", "x": 50, "y": 32,
     "description": "A velvet banquette backing onto a living cloud-moss feature wall with subtle ambient backlighting."},
    {"id": "t13", "name": "Reclaimed Oak Round", "capacity": 4, "location": "lounge", "x": 50, "y": 49,
     "description": "Solid heavy oak trunk slab, surrounded by comfortable custom linen-upholstered lounge chairs."},
    {"id": "t14", "name": "The Library Nook Sofa", "capacity": 2, "location": "lounge", "x": 50, "y": 66,
     "description": "Cozy research corner flanked by floating walnut bookmarks, architectural sketches, and soft bronze uplighting."},
    {"id": "t15", "name": "Botanical Pergola Seat", "capacity": 6, "location": "garden", "x": 50, "y": 83,
     "description": "Large hand-mosaicked outdoor slate table embedded in climbing jasmine vines with infrared canopy temperature controls."},
    {"id": "t6", "name": "Bar Stool 01 — Espresso Lab", "capacity": 1, "location": "bar", "x": 80, "y": 15,
     "description": "An interactive high stool directly facing our Customized Copper La Marzocco espresso machine."},
    {"id": "t7", "name": "Bar Stool 02 — Nitro Brew Tap", "capacity": 1, "location": "bar", "x": 80, "y": 32,
     "description": "Premium bar high-seating next to cold brew nitro taps. Barista craft conversation included."},
    {"id": "t8", "name": "Bar Stool 03 — Single Origin Pour", "capacity": 1, "location": "bar", "x": 80, "y": 49,
     "description": "Interactive bar seat facing the slow-drip glass siphon and Hario V60 brewing station."},
    {"id": "t9", "name": "Bar Stool 04 — Bean Roasting Corner", "capacity": 1, "location": "bar", "x": 80, "y": 66,
     "description": "Premium seat with clear line of sight to our vintage copper micro-roasting drum."},
    {"id": "t10", "name": "Bar Stool 05 — Herbal Apothecary", "capacity": 1, "location": "bar", "x": 80, "y": 83,
     "description": "High-stool bordering our living apothecary tray, where we harvest garnishes and botanical shrubs."},
]


# ═══════════════════════════════════════════════
#  REVIEWS (3 default)
# ═══════════════════════════════════════════════

REVIEWS = [
    {"id": "r1", "guestName": "Eleanor Vance", "rating": 5,
     "comment": "The Pistachio Cream Matcha is life-changing. Every corner of the space exhales deliberate calmness. A masterclass in café curation.",
     "date": "3 weeks ago"},
    {"id": "r2", "guestName": "Julian Thorne", "rating": 5,
     "comment": "Booked Table 1 (\"The Sunlit Window\") for a Sunday morning read. The sourdough toast was immaculate, and the booking was perfectly seamless.",
     "date": "2 weeks ago"},
    {"id": "r3", "guestName": "Mila Kincaid", "rating": 5,
     "comment": "Incredibly designed. I love that they let you choose which specific lounge table or garden spot you want to book on their floor map!",
     "date": "1 week ago"},
]


# ═══════════════════════════════════════════════
#  MOCK BOOKINGS (3 default)
# ═══════════════════════════════════════════════

MOCK_BOOKINGS = [
    {
        "id": "mock-1",
        "tableId": "t1", "tableName": "The Sunlit Window",
        "guestName": "Eleanor Vance",
        "guestEmail": "eleanor@domain.com", "guestPhone": "+1 (212) 555-0100",
        "date": TODAY_STRING, "time": "10:00",
        "guestsCount": 2, "notes": "Prefer oat-milk pairings.",
        "createdAt": datetime.now().isoformat(),
    },
    {
        "id": "mock-2",
        "tableId": "t2", "tableName": "Greenhouse Willow No. 1",
        "guestName": "Liam Thorne",
        "guestEmail": "liam@domain.com", "guestPhone": "+1 (212) 555-0101",
        "date": TODAY_STRING, "time": "11:30",
        "guestsCount": 4, "notes": "Celebrating a graduation.",
        "createdAt": datetime.now().isoformat(),
    },
    {
        "id": "mock-3",
        "tableId": "t4", "tableName": "The Mohair Velvet Sofa",
        "guestName": "Mila Sterling",
        "guestEmail": "mila@domain.com", "guestPhone": "+1 (212) 555-0102",
        "date": TODAY_STRING, "time": "11:00",
        "guestsCount": 5, "notes": "Requiring plenty of natural shadows.",
        "createdAt": datetime.now().isoformat(),
    },
]

# ═══════════════════════════════════════════════
#  USERS & SETTINGS
# ═══════════════════════════════════════════════

def build_seed_users():
    admin_email = os.getenv("SEED_ADMIN_EMAIL", "admin@fruit.com")
    admin_password = os.getenv("SEED_ADMIN_PASSWORD")
    guest_email = os.getenv("SEED_GUEST_EMAIL", "guest@fruit.com")
    guest_password = os.getenv("SEED_GUEST_PASSWORD")
    if not admin_password or not guest_password:
        raise RuntimeError(
            "SEED_ADMIN_PASSWORD and SEED_GUEST_PASSWORD must be set in backend/.env before running seed.py."
        )
    return [
        {
            "username": "admin",
            "email": admin_email,
            "password": get_password_hash(admin_password),
            "role": "admin",
        },
        {
            "username": "guest",
            "email": guest_email,
            "password": get_password_hash(guest_password),
            "role": "customer",
        },
    ]

SETTINGS = [
    {
        "id": "settings",
        "heroImageUrl": "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=1200"
    }
]


async def seed():
    """Drop existing data and insert all seed data."""
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DATABASE_NAME]

    # Drop existing collections
    for collection_name in ["menu_items", "table_spots", "bookings", "reviews", "users", "settings"]:
        await db.drop_collection(collection_name)
        print(f"  [DROP] Dropped collection: {collection_name}")

    # Seed menu items
    await db.menu_items.insert_many(MENU_ITEMS)
    print(f"  [OK] Seeded {len(MENU_ITEMS)} menu items")

    # Seed table spots
    await db.table_spots.insert_many(TABLE_SPOTS)
    print(f"  [OK] Seeded {len(TABLE_SPOTS)} table spots")

    # Seed reviews
    await db.reviews.insert_many(REVIEWS)
    print(f"  [OK] Seeded {len(REVIEWS)} reviews")

    # Seed mock bookings
    await db.bookings.insert_many(MOCK_BOOKINGS)
    print(f"  [OK] Seeded {len(MOCK_BOOKINGS)} mock bookings")

    # Seed users
    users = build_seed_users()
    await db.users.insert_many(users)
    print(f"  [OK] Seeded {len(users)} users")

    # Seed settings
    await db.settings.insert_many(SETTINGS)
    print(f"  [OK] Seeded {len(SETTINGS)} settings")

    # Create indexes for frequently queried fields
    await db.menu_items.create_index("id", unique=True)
    await db.menu_items.create_index("category")
    await db.table_spots.create_index("id", unique=True)
    await db.bookings.create_index("id", unique=True)
    await db.bookings.create_index("id", unique=True)
    await db.bookings.create_index([("tableId", 1), ("date", 1), ("time", 1)])
    await db.reviews.create_index("id", unique=True)
    await db.users.create_index("email", unique=True)
    print("  [OK] Created indexes")

    client.close()
    print("\n[DONE] Database seeded successfully!")


if __name__ == "__main__":
    print("[START] Seeding FruitRestaurant MongoDB database...\n")
    asyncio.run(seed())
