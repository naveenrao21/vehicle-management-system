
const employeeDropdown = document.getElementById("employee_name");
const vehicleDropdown = document.getElementById("vehicle_no");
const driverDropdown = document.getElementById("driver_name");
const travellingEmployeesDropdown = document.getElementById("employees_going_with");

const vehicleForm = document.getElementById("vehicleForm");
const startButton = document.getElementById("startButton");
const endButton = document.getElementById("endButton");
const message = document.getElementById("message");

let activeTripId = localStorage.getItem("activeTripId");


// SET BUTTON STATUS
function updateButtonStatus() {

    if (activeTripId) {

        startButton.disabled = true;
        endButton.disabled = false;

    } else {

        startButton.disabled = false;
        endButton.disabled = true;

    }

}


// CHECK WHETHER SAVED TRIP IS REALLY ACTIVE
async function checkActiveTrip() {

    if (!activeTripId) {
        activeTripId = null;
        updateButtonStatus();
        return;
    }

    try {

        const response = await fetch(
            `${TRIP_URL}?id=eq.${encodeURIComponent(activeTripId)}&select=id,end_date`,
            {
                method: "GET",
                headers: SUPABASE_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const records = await response.json();

        if (records.length === 0 || records[0].end_date !== null) {

            activeTripId = null;
            localStorage.removeItem("activeTripId");

        }

        updateButtonStatus();

    } catch (error) {

        console.error("Active trip checking error:", error);

        message.textContent =
            "Unable to verify active trip: " + error.message;

        // Do not allow ending an unverified trip.
        startButton.disabled = true;
        endButton.disabled = true;

    }

}


// LOAD EMPLOYEES INTO BOTH EMPLOYEE FIELDS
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

        employeeDropdown.innerHTML =
            '<option value="">Select Employee</option>';

        travellingEmployeesDropdown.innerHTML = "";

        employees.forEach(employee => {

            // MAIN EMPLOYEE
            const option1 = document.createElement("option");

            option1.value = employee.name;
            option1.textContent = employee.name;

            employeeDropdown.appendChild(option1);


            // MULTIPLE EMPLOYEE SELECTION
            const option2 = document.createElement("option");

            option2.value = employee.name;
            option2.textContent = employee.name;

            travellingEmployeesDropdown.appendChild(option2);

        });

        if (employees.length === 0) {

            employeeDropdown.innerHTML =
                '<option value="">No employees found</option>';

        }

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

    travellingEmployeesDropdown.style.display = "none";

    const wrapper = document.createElement("div");

    wrapper.style.width = "100%";
    wrapper.style.marginBottom = "18px";

    const searchInput = document.createElement("input");

    searchInput.type = "text";
    searchInput.placeholder = "Search employee name...";

    const employeeList = document.createElement("div");

    employeeList.style.width = "100%";
    employeeList.style.maxHeight = "240px";
    employeeList.style.overflowY = "auto";
    employeeList.style.border = "1px solid #cccccc";
    employeeList.style.borderRadius = "6px";
    employeeList.style.padding = "8px";
    employeeList.style.backgroundColor = "#ffffff";

    const selectedDisplay = document.createElement("div");

    selectedDisplay.style.marginTop = "10px";
    selectedDisplay.style.display = "flex";
    selectedDisplay.style.flexWrap = "wrap";
    selectedDisplay.style.gap = "6px";

    travellingEmployeesDropdown.parentNode.insertBefore(
        wrapper,
        travellingEmployeesDropdown
    );

    wrapper.appendChild(searchInput);
    wrapper.appendChild(employeeList);
    wrapper.appendChild(selectedDisplay);


    // DISPLAY SELECTED EMPLOYEES
    function renderSelectedEmployees() {

        selectedDisplay.innerHTML = "";

        Array.from(
            travellingEmployeesDropdown.selectedOptions
        ).forEach(option => {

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


    // DISPLAY EMPLOYEE CHECKBOXES
    function renderEmployees() {

        employeeList.innerHTML = "";

        const searchValue = searchInput.value.toLowerCase();

        const filteredEmployees = Array.from(
            travellingEmployeesDropdown.options
        ).filter(option =>
            option.textContent.toLowerCase().includes(searchValue)
        );

        if (filteredEmployees.length === 0) {

            employeeList.textContent = "No employees found";

            renderSelectedEmployees();

            return;

        }

        filteredEmployees.forEach(option => {

            const label = document.createElement("label");

            label.style.display = "flex";
            label.style.alignItems = "center";
            label.style.gap = "10px";
            label.style.padding = "8px";
            label.style.cursor = "pointer";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = option.selected;

            checkbox.style.width = "18px";
            checkbox.style.height = "18px";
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

        renderSelectedEmployees();

    }


    searchInput.addEventListener("input", renderEmployees);

    renderEmployees();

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

    if (
        !vehicleDropdown.value ||
        !driverDropdown.value ||
        !employeeDropdown.value
    ) {

        alert("Please select vehicle, driver and employee.");

        return;

    }

    startButton.disabled = true;
    startButton.textContent = "Starting Trip...";

    const selectedEmployees = Array.from(
        travellingEmployeesDropdown.selectedOptions
    ).map(option => option.value);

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

        if (!result.length || !result[0].id) {
            throw new Error("Trip ID was not returned by Supabase.");
        }

        activeTripId = result[0].id;

        localStorage.setItem("activeTripId", activeTripId);

        alert("Trip started successfully!");

        updateButtonStatus();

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

        updateButtonStatus();

        return;

    }

    endButton.disabled = true;
    endButton.textContent = "Ending Trip...";

    try {

        const response = await fetch(
            `${TRIP_URL}?id=eq.${encodeURIComponent(activeTripId)}`,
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

        // CLEAR MULTIPLE EMPLOYEE SELECTION
        Array.from(
            travellingEmployeesDropdown.options
        ).forEach(option => {
            option.selected = false;
        });

        updateButtonStatus();

    } catch (error) {

        console.error("End trip error:", error);

        alert("Unable to end trip: " + error.message);

        updateButtonStatus();

    } finally {

        endButton.textContent = "End Trip";

    }

});


// INITIALIZE
async function initialize() {

    // Default status before checking saved trip
    startButton.disabled = false;
    endButton.disabled = true;

    await Promise.all([
        loadEmployees(),
        loadVehicles(),
        loadDrivers()
    ]);

    await checkActiveTrip();

}

initialize();
