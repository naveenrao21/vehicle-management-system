
const employeeDropdown = document.getElementById("employee_name");
const vehicleForm = document.getElementById("vehicleForm");

const startButton = document.getElementById("startButton");
const endButton = document.getElementById("endButton");

const message = document.getElementById("message");

let activeTripId = localStorage.getItem("activeTripId");


// LOAD EMPLOYEES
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

        employees.forEach(employee => {
            const option = document.createElement("option");
            option.value = employee.name;
            option.textContent = employee.name;
            employeeDropdown.appendChild(option);
        });

    } catch (error) {
        console.error("Employee loading error:", error);
        message.textContent = "Employee loading failed: " + error.message;
    }
}


// START TRIP
vehicleForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (activeTripId) {
        alert("A trip is already active. Please end that trip first.");
        return;
    }

    startButton.disabled = true;
    startButton.textContent = "Starting Trip...";

    try {

        const tripData = {
            vehicle_no: document.getElementById("vehicle_no").value.trim(),
            driver_name: document.getElementById("driver_name").value.trim(),
            employee_name: employeeDropdown.value,
            start_date: new Date().toISOString(),
            end_date: null
        };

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
            throw new Error("Trip created, but trip ID was not returned.");
        }

        activeTripId = result[0].id;

        localStorage.setItem("activeTripId", activeTripId);

        alert("Trip started successfully!");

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
loadEmployees();

if (activeTripId) {
    startButton.disabled = true;
    endButton.disabled = false;
} else {
    startButton.disabled = false;
    endButton.disabled = true;
}
