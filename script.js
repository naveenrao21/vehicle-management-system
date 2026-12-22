
const employeeDropdown = document.getElementById("employee_name");
const vehicleDropdown = document.getElementById("vehicle_no");
const driverDropdown = document.getElementById("driver_name");
const travellingEmployeesDropdown = document.getElementById("employees_going_with");

const vehicleForm = document.getElementById("vehicleForm");
const startButton = document.getElementById("startButton");
const endButton = document.getElementById("endButton");
const message = document.getElementById("message");

let activeTripId = localStorage.getItem("activeTripId");


// COMMON DROPDOWN LOADER
async function loadDropdown(url, dropdown, column, label) {

    dropdown.innerHTML = `<option value="">Loading ${label}...</option>`;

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

        dropdown.innerHTML = "";

        if (dropdown.multiple) {

            records.forEach(record => {

                const option = document.createElement("option");

                option.value = record[column];
                option.textContent = record[column];

                dropdown.appendChild(option);

            });

            if (records.length === 0) {
                dropdown.innerHTML =
                    `<option disabled>No ${label} available</option>`;
            }

        } else {

            dropdown.innerHTML =
                `<option value="">Select ${label}</option>`;

            records.forEach(record => {

                const option = document.createElement("option");

                option.value = record[column];
                option.textContent = record[column];

                dropdown.appendChild(option);

            });

            if (records.length === 0) {
                dropdown.innerHTML =
                    `<option value="">No ${label} available</option>`;
            }

        }

    } catch (error) {

        console.error(`${label} loading error:`, error);

        dropdown.innerHTML =
            `<option value="">Unable to load ${label}</option>`;

        message.textContent =
            `Error loading ${label}: ${error.message}`;

    }

}


// LOAD MASTER DATA
function loadEmployees() {

    return loadDropdown(
        EMPLOYEE_URL,
        employeeDropdown,
        "name",
        "Employee"
    );

}

function loadVehicles() {

    return loadDropdown(
        VEHICLE_URL,
        vehicleDropdown,
        "vehicle_no",
        "Vehicle"
    );

}

function loadDrivers() {

    return loadDropdown(
        DRIVER_URL,
        driverDropdown,
        "driver_name",
        "Driver"
    );

}


// POPULATE TRAVELLING EMPLOYEES
// Uses the employee master data already loaded above
function loadTravellingEmployees() {

    travellingEmployeesDropdown.innerHTML = "";

    Array.from(employeeDropdown.options).forEach(option => {

        if (option.value !== "") {

            const newOption = document.createElement("option");

            newOption.value = option.value;
            newOption.textContent = option.textContent;

            travellingEmployeesDropdown.appendChild(newOption);

        }

    });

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

    // GET SELECTED TRAVELLING EMPLOYEES
    const selectedEmployees = Array.from(
        travellingEmployeesDropdown.selectedOptions
    )
    .map(option => option.value)
    .filter(value => value !== "");

    // CONVERT TO COMMA-SEPARATED STRING
    const employeesGoingWith = selectedEmployees.join(",");

    const tripData = {

        vehicle_no: vehicleDropdown.value,

        driver_name: driverDropdown.value,

        employee_name: employeeDropdown.value,

        employees_going_with: employeesGoingWith,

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

    } catch (error) {

        console.error("End trip error:", error);

        alert("Unable to end trip: " + error.message);

        endButton.disabled = false;

    } finally {

        endButton.textContent = "End Trip";

    }

});


// INITIALIZE
async function initialize() {

    await Promise.all([
        loadEmployees(),
        loadVehicles(),
        loadDrivers()
    ]);

    // Load the same employee master records into multi-select
    loadTravellingEmployees();

    if (activeTripId) {

        startButton.disabled = true;
        endButton.disabled = false;

    } else {

        startButton.disabled = false;
        endButton.disabled = true;

    }

}

initialize();
