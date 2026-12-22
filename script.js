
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

            const option1 = document.createElement("option");

            option1.value = employee.name;
            option1.textContent = employee.name;

            employeeDropdown.appendChild(option1);

            const option2 = document.createElement("option");

            option2.value = employee.name;
            option2.textContent = employee.name;

            travellingEmployeesDropdown.appendChild(option2);

        });

        // INITIALIZE SEARCHABLE MULTI-SELECT
        initializeEmployeeSearch();

    } catch (error) {

        console.error("Employee loading error:", error);

        employeeDropdown.innerHTML =
            '<option value="">Unable to load employees</option>';

        travellingEmployeesDropdown.innerHTML =
            '<option value="">Unable to load employees</option>';

        message.textContent = error.message;

    }

}


// SEARCHABLE MULTI-SELECT
function initializeEmployeeSearch() {

    // Hide original multiple select
    travellingEmployeesDropdown.style.display = "none";

    // Create wrapper
    const wrapper = document.createElement("div");

    wrapper.style.width = "100%";
    wrapper.style.position = "relative";
    wrapper.style.marginBottom = "18px";

    // Search input
    const searchInput = document.createElement("input");

    searchInput.type = "text";
    searchInput.placeholder = "Search employee name...";
    searchInput.style.width = "100%";
    searchInput.style.height = "45px";
    searchInput.style.marginBottom = "8px";

    // Employee list
    const employeeList = document.createElement("div");

    employeeList.style.width = "100%";
    employeeList.style.maxHeight = "180px";
    employeeList.style.overflowY = "auto";
    employeeList.style.border = "1px solid #cccccc";
    employeeList.style.borderRadius = "6px";
    employeeList.style.padding = "8px";
    employeeList.style.backgroundColor = "#ffffff";

    // Selected employee display
    const selectedDisplay = document.createElement("div");

    selectedDisplay.style.marginTop = "10px";
    selectedDisplay.style.display = "flex";
    selectedDisplay.style.flexWrap = "wrap";
    selectedDisplay.style.gap = "6px";

    // Insert new interface before original select
    travellingEmployeesDropdown.parentNode.insertBefore(
        wrapper,
        travellingEmployeesDropdown
    );

    wrapper.appendChild(searchInput);
    wrapper.appendChild(employeeList);
    wrapper.appendChild(selectedDisplay);


    // RENDER EMPLOYEES
    function renderEmployees() {

        const searchValue = searchInput.value.toLowerCase();

        employeeList.innerHTML = "";

        const filteredEmployees = Array.from(
            travellingEmployeesDropdown.options
        ).filter(option =>
            option.textContent.toLowerCase().includes(searchValue)
        );

        if (filteredEmployees.length === 0) {

            employeeList.textContent = "No employees found";

            return;

        }

        filteredEmployees.forEach(option => {

            const label = document.createElement("label");

            label.style.display = "flex";
            label.style.alignItems = "center";
            label.style.gap = "10px";
            label.style.padding = "8px";
            label.style.cursor = "pointer";
            label.style.fontSize = "15px";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = option.selected;
            checkbox.style.width = "17px";
            checkbox.style.height = "17px";
            checkbox.style.margin = "0";

            checkbox.addEventListener("change", function() {

                option.selected = checkbox.checked;

                renderEmployees();

            });

            const name = document.createElement("span");

            name.textContent = option.textContent;

            label.appendChild(checkbox);
            label.appendChild(name);

            employeeList.appendChild(label);

        });

    }


    // DISPLAY SELECTED EMPLOYEES
    function renderSelectedEmployees() {

        selectedDisplay.innerHTML = "";

        const selectedEmployees = Array.from(
            travellingEmployeesDropdown.selectedOptions
        );

        selectedEmployees.forEach(option => {

            const tag = document.createElement("span");

            tag.textContent = option.value + " ×";

            tag.style.backgroundColor = "#e3edff";
            tag.style.color = "#174fc7";
            tag.style.padding = "6px 10px";
            tag.style.borderRadius = "15px";
            tag.style.fontSize = "13px";
            tag.style.cursor = "pointer";

            tag.title = "Click to remove";

            tag.addEventListener("click", function() {

                option.selected = false;

                renderEmployees();

            });

            selectedDisplay.appendChild(tag);

        });

    }


    // SEARCH EVENT
    searchInput.addEventListener("input", function() {

        renderEmployees();

    });


    // UPDATE SELECTED EMPLOYEE DISPLAY
    const originalRender = renderEmployees;

    renderEmployees = function() {

        originalRender();

        renderSelectedEmployees();

    };

    renderEmployees();

}


// LOAD VEHICLES
async function loadVehicles() {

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

    // GET SELECTED EMPLOYEES
    const selectedEmployees = Array.from(
        travellingEmployeesDropdown.selectedOptions
    ).map(option => option.value);

    // COMMA-SEPARATED EMPLOYEE NAMES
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

        // Clear travelling employee selections
        Array.from(
            travellingEmployeesDropdown.options
        ).forEach(option => {
            option.selected = false;
        });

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
