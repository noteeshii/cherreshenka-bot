use tungstenite::{connect, ClientRequestBuilder};

fn main() {
  dotenvy::dotenv().ok();

  let url = std::env::var("REMOTE_PLAYER_URL").unwrap().as_str().parse().unwrap();
  let builder = ClientRequestBuilder::new(url);
  let (mut socket, _) = connect(builder).unwrap();

  while let Ok(msg) = socket.read() {
    println!("{}", msg);
  }

  println!("Hello, world!");
}
