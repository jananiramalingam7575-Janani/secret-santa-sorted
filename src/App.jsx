
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/santa";

function App() {
  const [page, setPage] = useState("home");
  const [group, setGroup] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [item, setItem] = useState("");
  const [price, setPrice] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);

  // Load saved group after refresh
  useEffect(() => {
    const savedGroupId = localStorage.getItem("secretSantaGroupId");

    if (!savedGroupId) return;

    const loadGroup = async () => {
      try {
        const response = await fetch(
          `${API_URL}/groups/${savedGroupId}`
        );

        const result = await response.json();

        if (response.ok && result.success) {
          setGroup(result.group);
          setPage("dashboard");
        } else {
          localStorage.removeItem("secretSantaGroupId");
        }
      } catch (error) {
        console.error("Unable to load group:", error);
      }
    };

    loadGroup();
  }, []);

  // CREATE GROUP AND SAVE IN MONGODB
  const createGroup = async (e) => {
    e.preventDefault();

    const data = new FormData(e.target);

    const groupData = {
      name: data.get("name"),
      budget: Number(data.get("budget")),
      date: data.get("date")
    };

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/groups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(groupData)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Group creation failed");
      }

      setGroup(result.group);

      localStorage.setItem(
        "secretSantaGroupId",
        result.group._id
      );

      setPage("dashboard");
      alert("Secret Santa group created successfully! 🎉");

    } catch (error) {
      console.error("Create group error:", error);
      alert(error.message || "Unable to create group. Check backend server.");
    } finally {
      setLoading(false);
    }
  };

  // JOIN GROUP USING INVITATION CODE
  const joinGroup = async (e) => {
    e.preventDefault();

    if (!joinCode.trim()) return;

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/groups/code/${encodeURIComponent(
          joinCode.trim().toUpperCase()
        )}`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Invalid invitation code");
      }

      setGroup(result.group);

      localStorage.setItem(
        "secretSantaGroupId",
        result.group._id
      );

      setPage("dashboard");
      setJoinCode("");
      alert("You joined the group successfully! 🎉");

    } catch (error) {
      alert(error.message || "Unable to join group");
    } finally {
      setLoading(false);
    }
  };

  // ADD WISHLIST ITEM
  const addWishlist = (e) => {
    e.preventDefault();

    if (!item.trim()) return;

    setWishlist([
      ...wishlist,
      {
        id: Date.now(),
        name: item,
        price
      }
    ]);

    setItem("");
    setPrice("");
  };

  // COPY INVITATION CODE
  const copyCode = async () => {
    if (!group?.code) return;

    try {
      await navigator.clipboard.writeText(group.code);
      alert("Invitation code copied!");
    } catch (error) {
      alert("Unable to copy invitation code.");
    }
  };

  return (
    <div className="app">
      {/* Animated Christmas decorations */}
      <div className="snow-layer" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <span
            className="snowflake"
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              animationDelay: `${(i % 8) * -1.4}s`,
              animationDuration: `${7 + (i % 6)}s`,
              fontSize: `${10 + (i % 4) * 5}px`
            }}
          >
            {i % 3 === 0 ? "✦" : "❄"}
          </span>
        ))}
      </div>

      <div className="running-santa" aria-hidden="true">
        <span className="santa-trail">✨ 🎁 ✨</span>
        <span className="santa-runner">🎅</span>
      </div>

      <div className="floating-star star-a">✦</div>
      <div className="floating-star star-b">✧</div>
      <div className="floating-star star-c">⭐</div>

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo" onClick={() => setPage("home")}>
          🎅 Secret<span>Santa</span>
        </div>

        <div className="nav-links">
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("dashboard")}>Dashboard</button>
          <button onClick={() => setPage("wishlist")}>Wishlist</button>
          <button className="nav-join" onClick={() => setPage("join")}>
            Join a group →
          </button>
        </div>
      </nav>

      {/* HOME PAGE */}
      {page === "home" && (
        <main>
          <section className="hero">
            <div className="hero-content">
              <span className="eyebrow">
                ✨ THE MAGIC OF GIVING IS HERE
              </span>

              <h1>
                Make this Christmas
                <br />
                <span className="red">a little more</span>{" "}
                <span className="green">magical.</span>
              </h1>

              <p>
                Bring your favourite people together for a little holiday
                magic. Create your Secret Santa group, draw names, and
                spread joy without the stress.
              </p>

              <div className="hero-buttons">
                <button
                  className="primary-btn"
                  onClick={() => setPage("create")}
                >
                  🎁 Create an exchange
                </button>

                <button
                  className="secondary-btn"
                  onClick={() => setPage("join")}
                >
                  Join with a code →
                </button>
              </div>

              <div className="trust">
                🔒 Private & secure <span>•</span> 🎄 Simple to use
              </div>
            </div>

            <div className="hero-art">
              <div className="art-glow"></div>
              <div className="orbit orbit-one"></div>
              <div className="orbit orbit-two"></div>
              <div className="santa-circle">🎅</div>
              <div className="gift gift1">🎁</div>
              <div className="gift gift2">🎁</div>
              <div className="gift gift3">🎀</div>
              <div className="art-star star1">⭐</div>
              <div className="art-star star2">✨</div>
              <div className="art-star star3">✦</div>
              <div className="art-note">Ho Ho Ho! ❤️</div>
            </div>
          </section>

          <section className="steps">
            <div className="section-heading">
              <span className="eyebrow">THE HOLIDAY MAGIC</span>
              <h2>Three steps. Endless smiles.</h2>
              <p>Everything you need for the perfect gift exchange.</p>
            </div>

            <div className="step-grid">
              <div className="step-card pink">
                <div className="step-icon">🎄</div>
                <span>01</span>
                <h3>Create your group</h3>
                <p>
                  Set up your exchange, choose a budget and invite your friends.
                </p>
              </div>

              <div className="step-card mint">
                <div className="step-icon">🎲</div>
                <span>02</span>
                <h3>Draw names secretly</h3>
                <p>
                  Everyone gets a random person. No peeking, no spoilers!
                </p>
              </div>

              <div className="step-card yellow">
                <div className="step-icon">🎁</div>
                <span>03</span>
                <h3>Spread the joy</h3>
                <p>
                  Explore wishlists and surprise someone with a thoughtful gift.
                </p>
              </div>
            </div>
          </section>

          <section className="feature-banner">
            <div>
              <span className="eyebrow">A LITTLE MORE MAGIC</span>
              <h2>
                Less organising.
                <br />
                More celebrating. 🎄
              </h2>
              <p>
                Keep the surprise alive with private assignments and easy
                group management.
              </p>
            </div>

            <div className="feature-points">
              <p>🔒 Private gift assignments</p>
              <p>💝 Personal wishlists</p>
              <p>💰 Custom gift budgets</p>
              <p>✨ Easy invitation codes</p>
            </div>
          </section>
        </main>
      )}

      {/* CREATE GROUP PAGE */}
      {page === "create" && (
        <section className="form-page">
          <div className="form-card">
            <div className="big-emoji">🎄</div>
            <span className="eyebrow">LET'S MAKE SOME MAGIC</span>
            <h2>Create your exchange</h2>
            <p>Set up your own Secret Santa celebration!</p>

            <form onSubmit={createGroup}>
              <label>Group name</label>
              <input
                name="name"
                placeholder="e.g. College Christmas Party"
                required
              />

              <label>Gift budget (₹)</label>
              <input
                name="budget"
                type="number"
                min="1"
                placeholder="500"
                required
              />

              <label>Exchange date</label>
              <input
                name="date"
                type="date"
                required
              />

              <button
                className="primary-btn full-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Creating..." : "Create my group 🎁"}
              </button>
            </form>

            <button
              className="back-btn"
              onClick={() => setPage("home")}
            >
              ← Back to home
            </button>
          </div>
        </section>
      )}

      {/* JOIN GROUP PAGE */}
      {page === "join" && (
        <section className="form-page">
          <div className="form-card">
            <div className="big-emoji">🎁</div>
            <span className="eyebrow">YOU'RE INVITED!</span>
            <h2>Join the celebration</h2>
            <p>Enter the invitation code shared by your organiser.</p>

            <form onSubmit={joinGroup}>
              <label>Invitation code</label>
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Enter invitation code"
                required
              />

              <button
                className="primary-btn full-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Joining..." : "Join exchange →"}
              </button>
            </form>

            <button
              className="back-btn"
              onClick={() => setPage("home")}
            >
              ← Back to home
            </button>
          </div>
        </section>
      )}

      {/* DASHBOARD PAGE */}
      {page === "dashboard" && (
        <section className="dashboard">
          <div className="dashboard-heading">
            <div>
              <span className="eyebrow">YOUR CHRISTMAS SPACE</span>
              <h2>Santa's Dashboard 🎅</h2>
              <p>Your holiday exchange at a glance.</p>
            </div>

            <span className="active-status">● Group Active</span>
          </div>

          {!group ? (
            <div className="empty-state">
              <div>🎄</div>
              <h3>No exchange created yet!</h3>
              <p>Create your first Secret Santa group to get started.</p>

              <button
                className="primary-btn"
                onClick={() => setPage("create")}
              >
                Create a group
              </button>
            </div>
          ) : (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <span>👥</span>
                  <p>Members</p>
                  <h3>1</h3>
                </div>

                <div className="stat-card">
                  <span>🎁</span>
                  <p>Gift Budget</p>
                  <h3>₹{group.budget}</h3>
                </div>

                <div className="stat-card">
                  <span>📅</span>
                  <p>Exchange Date</p>
                  <h3>{group.date}</h3>
                </div>
              </div>

              <div className="dashboard-grid">
                <div className="group-panel">
                  <h3>🎄 {group.name}</h3>
                  <p className="muted">
                    Your Secret Santa celebration is ready!
                  </p>

                  <div className="invite-box">
                    <div>
                      <small>INVITATION CODE</small>
                      <h2>{group.code}</h2>
                    </div>

                    <button onClick={copyCode}>
                      Copy code 📋
                    </button>
                  </div>
                </div>

                <div className="quick-panel">
                  <h3>Quick Actions ✨</h3>

                  <button onClick={() => setPage("wishlist")}>
                    💝 My Wishlist →
                  </button>

                  <button onClick={() => setPage("join")}>
                    👥 Join a group →
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {/* WISHLIST PAGE */}
      {page === "wishlist" && (
        <section className="wishlist-page">
          <div className="wishlist-heading">
            <span className="eyebrow">YOUR LITTLE GIFT DREAMS</span>
            <h2>My Wishlist 💝</h2>
            <p>Add the gifts you'd love to receive this Christmas!</p>
          </div>

          <form className="wishlist-form" onSubmit={addWishlist}>
            <label>Gift name</label>
            <input
              value={item}
              onChange={(e) => setItem(e.target.value)}
              placeholder="e.g. Books, headphones, teddy bear..."
              required
            />

            <label>Approximate price (₹)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter price"
            />

            <button className="primary-btn full-btn">
              + Add to wishlist
            </button>
          </form>

          <div className="wishlist-items">
            {wishlist.length === 0 ? (
              <div className="empty-state">
                <div>🎁</div>
                <h3>Your wishlist is waiting!</h3>
                <p>Add your first gift idea above.</p>
              </div>
            ) : (
              wishlist.map((gift) => (
                <div className="wishlist-item" key={gift.id}>
                  <span>🎁</span>

                  <div>
                    <h3>{gift.name}</h3>
                    <p>
                      {gift.price
                        ? `Approx. ₹${gift.price}`
                        : "Price not specified"}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setWishlist(
                        wishlist.filter((x) => x.id !== gift.id)
                      )
                    }
                  >
                    🗑️
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer>
        <div className="logo">
          🎅 Secret<span>Santa</span>
        </div>
        <p>Made with ❤️ for the joy of giving.</p>
        <span>© 2026 Secret Santa, Sorted</span>
      </footer>
    </div>
  );
}

export default App;
