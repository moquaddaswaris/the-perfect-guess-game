let inputValue = document.querySelector("#input-value");
let form = document.querySelector("#guess-form");
let msgBox = document.querySelector("#msg-box");

let computerNumber = Math.floor(Math.random() * 100) + 1; // Output: A number between 1 and 100
let a = -1;
let guesses = 0;

form.addEventListener("submit",function(event){
    event.preventDefault(); //Prevents page reload

    let userGuess = parseInt(inputValue.value); // Convert inputValue to number
    guesses++;

    if (isNaN(userGuess)) { //Not a number?
        msgBox.textContent = "Please enter a valid number";
        console.log("❌Please enter a valid number.");

    } else if (userGuess > computerNumber) {
        msgBox.textContent = "📉Lower number please...";
        console.log("📉Lower number please...");

    } else if (userGuess < computerNumber) {
        msgBox.textContent = "📈Higher number please...";
        console.log("Higher number please...");
        
    } else {
        msgBox.textContent = `🎉 Congratulations! You guessed it in ${guesses} attempts.`;
        console.log(`🎉 Congratulations! You guessed it in ${guesses} attempts.`);

        //This function reaload the page after 5 sec of diplaying message
        setTimeout(()=>{
            location.reload();
        },5000)
    }

    inputValue.value = ""; // Clear input field after each attempt

});