# Fusion stop assembly importer (experimental)

Copy the entire fusion_stop_import directory into the Fusion Scripts folder, or add the script through Utilities > Add-ins > Scripts and Add-ins. Keep the Python files and manifest together. Run the script and select the CAD JSON exported by Studio. It creates a new design rather than modifying the active design.

Verify two components, X/Z hole placement, Y thickness, center coordinates, units and four through holes per block against the exported manifest. Save only after review. If the script fails, close the partial design without saving. The API runtime and installation have not been verified on Fusion or macOS Catalina. No manufacturing or motion approval is implied.
