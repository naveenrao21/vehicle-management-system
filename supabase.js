
const SUPABASE_URL = "https://nsxxhvwgbljnoqdhkahl.supabase.co";

const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5zeHhodndnYmxqbm9xZGhrYWhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5NjM0MzUsImV4cCI6MjExMjUzOTQzNX0.djCurO3R6XyNh21fbvf54DEuMZ_1wbgweJF2_r9kNTM";

const EMPLOYEE_URL = `${SUPABASE_URL}/rest/v1/employee`;

const TRIP_URL = `${SUPABASE_URL}/rest/v1/vehicle_trips`;

const VEHICLE_URL = `${SUPABASE_URL}/rest/v1/vechile_master`;

const DRIVER_URL = `${SUPABASE_URL}/rest/v1/driver_master`;

const SUPABASE_HEADERS = {
    "apikey": SUPABASE_ANON_KEY,
    "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    "Content-Type": "application/json"
};
