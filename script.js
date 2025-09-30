class Person {
    constructor(name, dob, designation = "Unknown") {
        this.name = name;
        this.dob = dob;
        this.children = [];
        this.spouse = null;
        this.designation = designation;
    }

    addChild(child) {
        this.children.push(child);
    }

    setSpouse(spouse) {
        this.spouse = spouse;
    }
}

class FamilyTree {
    constructor(root) {
        this.root = root;
    }

    addChildToParent(parentName, childName, childDob, designation, spouseName) {
        if (!parentName) {
            parentName = "Grandfather"; // Default to "Grandfather" if no parent is specified
        }

        let parent = this.findPerson(this.root, parentName);

        if (parent) {
            let child = new Person(childName, childDob, designation);  // Include designation
            parent.addChild(child);

            // If a spouse name is provided, create and connect the spouse
            if (spouseName) {
                let spouse = new Person(spouseName, "Unknown", "Spouse");  // Default "Unknown" for dob
                child.setSpouse(spouse);  // Set spouse for the child
            }

            console.log(`${childName} added as child of ${parentName}`);
            this.renderTree(); // Re-render the tree after adding a person
        } else {
            alert(`Parent "${parentName}" not found!`);
        }
    }

    findPerson(root, name) {
        if (!root) return null;
        if (root.name === name) return root;

        for (let child of root.children) {
            let found = this.findPerson(child, name);
            if (found) return found;
        }

        return null;
    }

    renderTree() {
        // Clear the previous tree rendering
        d3.select('#family-tree').selectAll('*').remove();
        
        const width = 1200;  // Width of the container
        const height = 800;  // Height to fit on the screen

        // Create a hierarchy from the root node and apply the tree layout
        const root = d3.hierarchy(this.root, d => d.children);

        // Create the tree layout in landscape mode with 3-4 pixel separation
        const treeLayout = d3.tree().size([width - 200, height - 100]).separation((a, b) => {
            // Adjust the separation between nodes to ensure 3-4 pixel gap
            return 1;  // You can adjust the separation factor here to fine-tune the gap.
        });

        treeLayout(root);

        // Set the initial position of the root node to the center of the screen
        root.x = width / 2;  // Horizontal center
        root.y = height / 4; // Vertical top position

        // Create the SVG container
        const svg = d3.select('#family-tree').selectAll('svg').data([root]);

        const svgEnter = svg.enter().append('svg')
            .attr('width', width)
            .attr('height', height)
            .append('g');

        // Draw the links (lines between nodes)
        svgEnter.append('g')
            .selectAll('.link')
            .data(root.links())
            .enter().append('line')
            .attr('class', 'link')
            .attr('x1', d => d.source.x)
            .attr('y1', d => d.source.y)
            .attr('x2', d => d.target.x)
            .attr('y2', d => d.target.y)
            .style('stroke', '#555')
            .style('stroke-width', '2px');

        // Draw the nodes
        const nodes = svgEnter.append('g')
            .selectAll('.node')
            .data(root.descendants())
            .enter().append('g')
            .attr('class', 'node')
            .attr('transform', d => `translate(${d.x}, ${d.y})`);

        // Add circle for each node
        nodes.append('circle')
            .attr('r', d => Math.max(d.data.name.length * 6, 50))  
            .style('fill', '#6c757d')
            .style('stroke', '#333')
            .style('stroke-width', '2px');

        
        nodes.append('text')
            .attr('dy', -15)  // Move label up a bit
            .attr('text-anchor', 'middle')
            .style('fill', '#fff')
            .style('font-size', '18px')  // Increased font size
            .text(d => d.data.name);

        // Position spouses next to the person and add a connecting line with a 4px gap
        root.descendants().forEach(d => {
            if (d.data.spouse) {
                const spouseX = d.x + 120 + 4; // Adjust spacing for spouse with a 4px gap
                const spouseY = d.y;

                // Draw the spouse node
                svgEnter.append('circle')
                    .attr('r', Math.max(d.data.spouse.name.length * 6, 50)) // Same size logic for spouse
                    .attr('cx', spouseX)
                    .attr('cy', spouseY)
                    .style('fill', '#a1b0b9')
                    .style('stroke', '#333')
                    .style('stroke-width', '2px');

                // Draw the line connecting the person to their spouse, with a 4px gap adjustment
                svgEnter.append('line')
                    .attr('x1', d.x + 50) // Connect to edge of the person's node
                    .attr('y1', d.y)
                    .attr('x2', spouseX - 50) // Connect to edge of the spouse's node
                    .attr('y2', spouseY)
                    .style('stroke', '#555')
                    .style('stroke-width', '2px');

                // Add label for spouse (inside spouse node)
                svgEnter.append('text')
                    .attr('x', spouseX)  // Position label at the center of the spouse node
                    .attr('y', spouseY + 5)  // Position label below the center of the spouse node
                    .attr('text-anchor', 'middle')
                    .style('fill', '#fff')
                    .style('font-size', '18px')  // Increased font size for spouse label
                    .text(d.data.spouse.name);
            }
        });

        // Ensure the family tree container expands when new nodes are added
        d3.select('#family-tree')
            .style('height', `${height}px`)
            .style('overflow-y', 'auto');  // Enable scrolling if necessary
    }
}

const rootPerson = new Person('Grandfather', '1940-05-15');
const familyTree = new FamilyTree(rootPerson);

document.getElementById('set-grandfather').addEventListener('click', function () {
    const name = document.getElementById('grandfather-name').value;
    const dob = document.getElementById('grandfather-dob').value;

    if (name && dob) {
        rootPerson.name = name;
        rootPerson.dob = dob;
        familyTree.renderTree();
        alert("Grandfather's information set!");
    } else {
        alert("Please fill in all fields.");
    }
});

document.getElementById('add-person').addEventListener('click', function () {
    const name = document.getElementById('name').value;
    const dob = document.getElementById('dob').value;
    const parentName = document.getElementById('parent-name').value;
    const designation = document.getElementById('designation').value;
    const spouseName = document.getElementById('spouse-name').value;

    if (name && dob) {
        familyTree.addChildToParent(parentName, name, dob, designation, spouseName);
    } else {
        alert("Please fill in all fields.");
    }
});
