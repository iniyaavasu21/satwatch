import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import List "mo:core/List";
import Int "mo:core/Int";
import Outcall "http-outcalls/outcall";

actor SatWatch {

  type Satellite = {
    id : Nat;
    name : Text;
    tleLine1 : Text;
    tleLine2 : Text;
    lastUpdated : Int;
  };

  var satellites : [Satellite] = [];
  var lastFetch : Int = 0;

  // Transform function required by HTTP outcalls
  public query func transform(input : Outcall.TransformationInput) : async Outcall.TransformationOutput {
    Outcall.transform(input)
  };

  // Parse TLE text (3-line sets: name, line1, line2)
  func parseTLE(raw : Text) : [Satellite] {
    let lines = raw.split(#char '\n').toArray();
    let buf = List.empty<Satellite>();
    var i = 0;
    var id = 0;
    let now = Time.now();
    while (i + 2 < lines.size()) {
      let name = lines[i].trim(#char ' ').trim(#char '\r');
      let l1   = lines[i + 1].trim(#char ' ').trim(#char '\r');
      let l2   = lines[i + 2].trim(#char ' ').trim(#char '\r');
      let l1arr = l1.toArray();
      let l2arr = l2.toArray();
      if (l1arr.size() > 10 and l2arr.size() > 10) {
        let f1 = Text.fromChar(l1arr[0]);
        let f2 = Text.fromChar(l2arr[0]);
        if (f1 == "1" and f2 == "2" and name.size() > 0) {
          buf.add({ id = id; name = name; tleLine1 = l1; tleLine2 = l2; lastUpdated = now });
          id += 1;
          if (id >= 500) { return buf.toArray() };
          i += 3;
        } else {
          i += 1;
        };
      } else {
        i += 1;
      };
    };
    buf.toArray()
  };

  public func refreshSatellites() : async Text {
    try {
      let tleUrl = "https://celestrak.org/GP/GP.php?GROUP=active&FORMAT=tle";
      let body = await Outcall.httpGetRequest(tleUrl, [], transform);
      let parsed = parseTLE(body);
      satellites := parsed;
      lastFetch := Time.now();
      "OK: " # parsed.size().toText() # " satellites loaded"
    } catch (_) {
      "Error fetching TLE data"
    }
  };

  public query func getSatellites() : async [Satellite] {
    satellites
  };

  public query func getSatelliteCount() : async Nat {
    satellites.size()
  };

  public query func getLastFetchTime() : async Int {
    lastFetch
  };

  // Auto-refresh every hour
  let _timer = Timer.recurringTimer<system>(#seconds(3600), func() : async () {
    ignore await refreshSatellites();
  });
};
