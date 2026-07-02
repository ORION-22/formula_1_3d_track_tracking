import requests
import json
import os
import time

OPENF1_BASE = 'https://api.openf1.org/v1'
OUTPUT_DIR = './public/data/replays'

def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # 1. Target Monza 2026 Race
    print("Searching for Monza 2026 Race...")
    res = requests.get(f'{OPENF1_BASE}/sessions', params={
        'year': 2025,
        'circuit_short_name': 'Monza',
        'session_name': 'Race'
    })
    
    sessions = res.json()
    if not sessions:
        print("❌ Monza 2026 Race session not found.")
        return
        
    session = sessions[0]
    session_key = session['session_key']
    print(f"✅ Found session key: {session_key}")

    # 2. Fetch Drivers
    drivers = requests.get(f'{OPENF1_BASE}/drivers', params={'session_key': session_key}).json()
    driver_numbers = [d['driver_number'] for d in drivers]

    # 3. Fetch Location Data with Chunking
    # To avoid API timeouts/limits, fetch data per driver
    all_locations = []
    for driver_num in driver_numbers:
        print(f"Fetching location for Driver #{driver_num}...")
        # Add date parameters if the session is too large to download in one go
        res = requests.get(f'{OPENF1_BASE}/location', params={
            'session_key': session_key,
            'driver_number': driver_num
        })
        if res.status_code == 200:
            all_locations.extend(res.json())
        time.sleep(0.5) # Respect API rate limits

    # 4. Save the Data
    replay = {
        'session': session,
        'drivers': drivers,
        'location': all_locations
    }
    
    filepath = os.path.join(OUTPUT_DIR, "monza_race_2025.json")
    with open(filepath, 'w') as f:
        json.dump(replay, f)
    print(f"💾 Saved successfully to {filepath}")

if __name__ == '__main__':
    main()