
const employeeDropdown = document.getElementById("employee_name");
const vehicleDropdown = document.getElementById("vehicle_no");
const driverDropdown = document.getElementById("driver_name");

const vehicleForm = document.getElementById("vehicleForm");

const startButton = document.getElementById("startButton");
const endButton = document.getElementById("endButton");

const message = document.getElementById("message");

let activeTripId = localStorage.getItem("activeTripId");


// LOAD DROPDOWN DATA
async function loadDropdown(url, dropdown, column, placeholder) {

    dropdown.innerHTML = `<option value="">Loading ${placeholder}...</option>`;

    try {

        const response = await fetch(
            `${url}?select=${column}&order=${column}.asc`,
            {
                method: "GET",
                headers: SUPABASE_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const records = await response.json();

        dropdown.innerHTML = `<option value="">Select ${placeholder}</option>`;

        records.forEach(record => {

            const option = document.createElement("option");

            option.value = record[column];
            option.textContent = record[column];

            dropdown.appendChild(option);

        });

        if (records.length === 0) {
            dropdown.innerHTML = `<option value="">No ${placeholder} found</option>`;
        }

    } catch (error) {

        console.error(`${placeholder} loading error:`, error);

        dropdown.innerHTML = `<option value="">Unable to load ${placeholder}</option>`;

        message.textContent = error.message;

    }
}


// LOAD MASTER TABLES
function loadEmployees() {
    return loadDropdown(EMPLOYEE_URL, employeeDropdown, "name", "Employee");
}

function loadVehicles() {
    return loadDropdown(VEHICLE_URL, vehicleDropdown, "vehicle_no", "Vehicle");
}

function loadDrivers() {
    return loadDropdown(DRIVER_URL, driverDropdown, "driver_name", "Driver");
}


// START TRIP
vehicleForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (activeTripId) {
        alert("A trip is already active. Please end it first.");
        return;
    }

    startButton.disabled = true;
    startButton.textContent = "Starting Trip...";

    const tripData = {

        vehicle_no: vehicleDropdown.value,

        driver_name: driverDropdown.value,

        employee_name: employeeDropdown.value,

        start_date: new Date().toISOString(),

        end_date: null

    };

    try {

        const response = await fetch(TRIP_URL, {

            method: "POST",

            headers: {
                ...SUPABASE_HEADERS,
                "Prefer": "return=representation"
            },

            body: JSON.stringify(tripData)

        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const result = await response.json();

        activeTripId = result[0].id;

        localStorage.setItem("activeTripId", activeTripId);

        alert("Trip started successfully!");

        startButton.disabled = true;
        endButton.disabled = false;

    } catch (error) {

        console.error("Start trip error:", error);

        alert("Unable to start trip: " + error.message);

        startButton.disabled = false;

    } finally {

        startButton.textContent = "Start Trip";

    }

});


// END TRIP
endButton.addEventListener("click", async function() {

    if (!activeTripId) {
        alert("No active trip found.");
        return;
    }

    endButton.disabled = true;
    endButton.textContent = "Ending Trip...";

    try {

        const response = await fetch(
            `${TRIP_URL}?id=eq.${activeTripId}`,
            {

                method: "PATCH",

                headers: {
                    ...SUPABASE_HEADERS,
                    "Prefer": "return=minimal"
                },

                body: JSON.stringify({

                    end_date: new Date().toISOString()

                })

            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        alert("Trip ended successfully!");

        localStorage.removeItem("activeTripId");

        activeTripId = null;

        vehicleForm.reset();

        startButton.disabled = false;
        endButton.disabled = true;

        message.textContent = "";

    } catch (error) {

        console.error("End trip error:", error);

        alert("Unable to end trip: " + error.message);

        endButton.disabled = false;

    } finally {

        endButton.textContent = "End Trip";

    }

});


// INITIALIZE
document.addEventListener("DOMContentLoaded", function() {

    loadEmployees();
    loadVehicles();
    loadDrivers();

    if (activeTripId) {

        startButton.disabled = true;
        endButton.disabled = false;

    } else {

        startButton.disabled = false;
        endButton.disabled = true;

    }

});
