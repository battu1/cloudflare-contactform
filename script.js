const form = document.querySelector("#contact-form");
const button = document.querySelector("#submit-button");
const status = document.querySelector("#status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  button.disabled = true;
  button.textContent = "Sending...";
  status.textContent = "";

  const values = Object.fromEntries(new FormData(form).entries());

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Unable to send your message.");

    status.textContent = "Your message was sent successfully. Thank you!";
    form.reset();
  } catch (error) {
    status.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    button.disabled = false;
    button.textContent = "Send message";
  }
});