
const employeeDropdown = document.getElementById("employee_name");
const vehicleDropdown = document.getElementById("vehicle_no");
const driverDropdown = document.getElementById("driver_name");
const travellingEmployeesDropdown = document.getElementById("employees_going_with");

const vehicleForm = document.getElementById("vehicleForm");
const startButton = document.getElementById("startButton");
const endButton = document.getElementById("endButton");
const message = document.getElementById("message");

let activeTripId = localStorage.getItem("activeTripId");


// LOAD EMPLOYEES INTO BOTH DROPDOWNS
async function loadEmployees() {

    try {

        const response = await fetch(
            `${EMPLOYEE_URL}?select=name&order=name.asc`,
            {
                method: "GET",
                headers: SUPABASE_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const employees = await response.json();

        // MAIN EMPLOYEE DROPDOWN
        employeeDropdown.innerHTML =
            '<option value="">Select Employee</option>';

        // MULTIPLE EMPLOYEE DROPDOWN
        travellingEmployeesDropdown.innerHTML = "";

        employees.forEach(employee => {

            // Single employee selection
            const option1 = document.createElement("option");

            option1.value = employee.name;
            option1.textContent = employee.name;

            employeeDropdown.appendChild(option1);


            // Multiple employee selection
            const option2 = document.createElement("option");

            option2.value = employee.name;
            option2.textContent = employee.name;

            travellingEmployeesDropdown.appendChild(option2);

        });

        if (employees.length === 0) {

            employeeDropdown.innerHTML =
                '<option value="">No employees found</option>';

            travellingEmployeesDropdown.innerHTML =
                '<option disabled>No employees found</option>';

        }

    } catch (error) {

        console.error("Employee loading error:", error);

        employeeDropdown.innerHTML =
            '<option value="">Unable to load employees</option>';

        travellingEmployeesDropdown.innerHTML =
            '<option disabled>Unable to load employees</option>';

        message.textContent = error.message;

    }

}


// LOAD VEHICLES
async function loadVehicles() {

    vehicleDropdown.innerHTML =
        '<option value="">Loading vehicles...</option>';

    try {

        const response = await fetch(
            `${VEHICLE_URL}?select=vehicle_no&order=vehicle_no.asc`,
            {
                method: "GET",
                headers: SUPABASE_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const vehicles = await response.json();

        vehicleDropdown.innerHTML =
            '<option value="">Select Vehicle</option>';

        vehicles.forEach(vehicle => {

            const option = document.createElement("option");

            option.value = vehicle.vehicle_no;
            option.textContent = vehicle.vehicle_no;

            vehicleDropdown.appendChild(option);

        });

        if (vehicles.length === 0) {

            vehicleDropdown.innerHTML =
                '<option value="">No Vehicle found</option>';

        }

    } catch (error) {

        console.error("Vehicle loading error:", error);

        vehicleDropdown.innerHTML =
            '<option value="">Unable to load vehicles</option>';

        message.textContent = error.message;

    }

}


// LOAD DRIVERS
async function loadDrivers() {

    driverDropdown.innerHTML =
        '<option value="">Loading drivers...</option>';

    try {

        const response = await fetch(
            `${DRIVER_URL}?select=driver_name&order=driver_name.asc`,
            {
                method: "GET",
                headers: SUPABASE_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const drivers = await response.json();

        driverDropdown.innerHTML =
            '<option value="">Select Driver</option>';

        drivers.forEach(driver => {

            const option = document.createElement("option");

            option.value = driver.driver_name;
            option.textContent = driver.driver_name;

            driverDropdown.appendChild(option);

        });

        if (drivers.length === 0) {

            driverDropdown.innerHTML =
                '<option value="">No Driver found</option>';

        }

    } catch (error) {

        console.error("Driver loading error:", error);

        driverDropdown.innerHTML =
            '<option value="">Unable to load drivers</option>';

        message.textContent = error.message;

    }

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

    // CONVERT EMPLOYEE NAMES INTO COMMA-SEPARATED STRING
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

    startButton.disabled = !!activeTripId;
    endButton.disabled = !activeTripId;

}

initialize();
