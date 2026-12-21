
const SUPABASE_URL = "https://nsxxhvwgbljnoqdhkahl.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "YOUR_EXISTING_PUBLISHABLE_KEY";

const TABLE_URL = `${SUPABASE_URL}/rest/v1/vehicle_trips`;

const SUPABASE_HEADERS = {
    "apikey": SUPABASE_PUBLISHABLE_KEY,
    "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
    "Content-Type": "application/json",
    "Prefer": "return=minimal"
};
