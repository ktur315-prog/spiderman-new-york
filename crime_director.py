import random, time, uuid
TYPES = ["street_robbery", "car_theft", "gang_assault", "pursuit", "bank_alarm", "hostage_rescue"]
class CrimeDirector:
    def __init__(self):
        self.active = {}
        self.last_type = None
    def next_event(self):
        options = [x for x in TYPES if x != self.last_type]
        kind = random.choice(options)
        self.last_type = kind
        event = {"id": str(uuid.uuid4()), "type": kind, "district": random.choice(["Manhattan", "Brooklyn", "Midtown"]), "created_at": time.time(), "reward_xp": random.randint(30, 90)}
        self.active[event["id"]] = event
        return event
    def complete(self, event_id):
        event = self.active.pop(event_id, None)
        return {"completed": bool(event), "event": event}
