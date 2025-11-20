interface DataPoint {
    [key: string]: any;
}

interface BaggingParams {
    n_estimators: number;
    max_samples: number;
    max_features: number;
    base_estimator_params: {
        max_depth?: number | null;
        min_samples_leaf: number;
    };
}

export async function runBagging(
    dataset: DataPoint[],
    features: string[],
    target: string,
    params: BaggingParams
): Promise<DataPoint[] | null> {
    try {
        const response = await fetch('http://localhost:5000/bagging', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                dataset,
                features,
                target,
                params,
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error calling bagging API:', error);
        throw error;
    }
}