
console.log("JavaScript connected successfully!");



const studentForm = document.getElementById("studentForm");
const roomForm = document.getElementById("roomForm");

const studentTable = document.getElementById("studentTable");
const roomTable = document.getElementById("roomTable");

const studentRoom = document.getElementById("studentRoom");

const cancelEditBtn = document.getElementById("cancelEdit");



let students = JSON.parse(localStorage.getItem("students")) || [];
let rooms = JSON.parse(localStorage.getItem("rooms")) || [];



function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("rooms", JSON.stringify(rooms));
}


function updateDashboard() {

    document.getElementById("totalStudents").innerText =
        students.length;

    document.getElementById("totalRooms").innerText =
        rooms.length;

    let availableBeds = rooms.reduce((total, room) => {

        let occupied = students.filter(
            student => student.room === room.number
        ).length;

        return total + room.capacity - occupied;

    }, 0);

    document.getElementById("availableBeds").innerText =
        availableBeds;
}



function updateRoomDropdown(currentStudentId = null) {

    studentRoom.innerHTML =
        '<option value="">Select Room</option>';

    rooms.forEach(room => {

        let occupied = students.filter(
            student => student.room === room.number
        ).length;

        let currentStudent = students.find(
            student => String(student.id) === String(currentStudentId)
        );

        let isCurrentRoom =
            currentStudent && currentStudent.room === room.number;

        if (occupied < room.capacity || isCurrentRoom) {

            const option = document.createElement("option");

            option.value = room.number;
            option.textContent = room.number;

            studentRoom.appendChild(option);
        }
    });
}



studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const id = document.getElementById("studentId").value;

    const name = document.getElementById("studentName").value.trim();

    const phone = document.getElementById("studentPhone").value.trim();

    const course = document.getElementById("studentCourse").value.trim();

    const room = studentRoom.value;

    if (!room) {
        alert("Please select a room!");
        return;
    }

    const selectedRoom = rooms.find(
        r => r.number === room
    );

    const occupied = students.filter(
        s => s.room === room && String(s.id) !== id
    ).length;

    if (!selectedRoom || occupied >= selectedRoom.capacity) {
        alert("Room is full or unavailable!");
        return;
    }

    if (id) {

        const index = students.findIndex(
            s => String(s.id) === id
        );

        if (index !== -1) {

            students[index] = {
                id: Number(id),
                name: name,
                phone: phone,
                course: course,
                room: room
            };
        }

    } else {

        students.push({

            id: Date.now(),
            name: name,
            phone: phone,
            course: course,
            room: room

        });
    }

    saveData();

    studentForm.reset();

    resetEdit();

    renderAll();

    alert("Student saved successfully!");

});



function renderStudents() {

    studentTable.innerHTML = "";

    students.forEach(student => {

        const row = document.createElement("tr");

        [
            student.name,
            student.phone,
            student.course,
            student.room
        ].forEach(value => {

            const td = document.createElement("td");

            td.textContent = value;

            row.appendChild(td);
        });

        

        const action = document.createElement("td");

       

        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";

        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", function() {
            editStudent(student.id);
        });

        

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function() {
            deleteStudent(student.id);
        });

        action.append(editBtn, deleteBtn);

        row.appendChild(action);

        studentTable.appendChild(row);
    });
}



function editStudent(id) {

    const student = students.find(
        s => s.id === id
    );

    if (!student) return;

    document.getElementById("studentId").value = student.id;

    document.getElementById("studentName").value = student.name;

    document.getElementById("studentPhone").value = student.phone;

    document.getElementById("studentCourse").value = student.course;

    updateRoomDropdown(student.id);

    studentRoom.value = student.room;

    document.getElementById("studentSubmit").textContent =
        "Update Student";

    cancelEditBtn.hidden = false;

    studentForm.scrollIntoView({
        behavior: "smooth"
    });
}


function resetEdit() {

    document.getElementById("studentId").value = "";

    document.getElementById("studentSubmit").textContent =
        "Add Student";

    cancelEditBtn.hidden = true;

    updateRoomDropdown();
}



cancelEditBtn.addEventListener("click", function() {

    studentForm.reset();

    resetEdit();

});


function deleteStudent(id) {

    if (confirm("Are you sure you want to delete this student?")) {

        students = students.filter(
            student => student.id !== id
        );

        saveData();

        renderAll();

        alert("Student deleted successfully!");
    }
}


roomForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const number = document.getElementById("roomNumber").value.trim();

    const capacity = Number(
        document.getElementById("roomCapacity").value
    );

    if (!number) {
        alert("Please enter room number!");
        return;
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
        alert("Please enter a valid room capacity!");
        return;
    }

    const roomExists = rooms.some(
        room => room.number.toLowerCase() === number.toLowerCase()
    );

    if (roomExists) {

        alert("This room already exists!");

        return;
    }

    rooms.push({

        number: number,
        capacity: capacity

    });

    saveData();

    roomForm.reset();

    renderAll();

    alert("Room added successfully!");

});



function renderRooms() {

    roomTable.innerHTML = "";

    rooms.forEach(room => {

        const occupied = students.filter(
            student => student.room === room.number
        ).length;

        const available = room.capacity - occupied;

        const row = document.createElement("tr");

        [
            room.number,
            room.capacity,
            occupied,
            available
        ].forEach(value => {

            const td = document.createElement("td");

            td.textContent = value;

            row.appendChild(td);
        });

        
        const action = document.createElement("td");

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function() {
            deleteRoom(room.number);
        });

        action.appendChild(deleteBtn);

        row.appendChild(action);

        roomTable.appendChild(row);
    });
}


function deleteRoom(number) {

    const occupied = students.some(
        student => student.room === number
    );

    if (occupied) {

        alert("This room has students. Remove or reassign them first!");

        return;
    }

    if (confirm("Are you sure you want to delete this room?")) {

        rooms = rooms.filter(
            room => room.number !== number
        );

        saveData();

        renderAll();

        alert("Room deleted successfully!");
    }
}



function renderAll() {

    renderStudents();

    renderRooms();

    updateRoomDropdown();

    updateDashboard();
}



renderAll();
